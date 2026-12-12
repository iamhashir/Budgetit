import { paginationOptsValidator, type PaginationOptions } from 'convex/server';
import { ConvexError,v } from 'convex/values';
import { mutation,query,type QueryCtx,type MutationCtx,type ExpenseDoc } from './model';
import { validateMerchant } from '../shared/merchant';
import { validateCategoryName } from '../shared/category';
import { expenseChangeValidator } from './validators';
import { canonicalChange,nextCloudRecord,validateDateRange,validateExpenseChange,validateUUID,type ApplyExpenseResult,type CloudExpenseRecord } from '../shared/cloudExpense';

// A fixed shared test workspace, never an identity supplied by the caller.
function owner():string {
  if(process.env.BUDGETIT_ENABLE_UNAUTHENTICATED_DEMO!=='1')throw new ConvexError('DEMO_SYNC_DISABLED');
  return 'budgetit-demo-v1';
}
function record(doc:ExpenseDoc):CloudExpenseRecord{
  return {id:doc.localId,version:doc.version,createdAt:doc.createdAt,updatedAt:doc.updatedAt,data:doc.data};
}
async function find(ctx:QueryCtx|MutationCtx,user:string,id:string){
  return await ctx.db.query('expenseRecords').withIndex('by_owner_id',q=>q.eq('owner',user).eq('localId',id)).unique();
}
async function fingerprint(value:string):Promise<string>{
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
  return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
}
function boundedPage(options:PaginationOptions):PaginationOptions {
  if(!Number.isSafeInteger(options.numItems)||options.numItems<1||options.numItems>100)throw new ConvexError('INVALID_PAGE_SIZE');
  // Preserve reactive pagination cursors, but own both resource limits server-side.
  return {...options,maximumRowsRead:1000,maximumBytesRead:1_000_000};
}

// Reactive and bounded month/date-range subscription; enabled only on an explicitly configured test deployment.
export const listByDate=query({
  args:{start:v.string(),end:v.string(),paginationOpts:paginationOptsValidator},
  handler:async(ctx,{start,end,paginationOpts})=>{
    const user=owner();
    validateDateRange(start,end);
    const page=await ctx.db.query('expenseRecords').withIndex('by_owner_date',q=>q.eq('owner',user).gte('date',start).lte('date',end)).order('desc').paginate(boundedPage(paginationOpts));
    return {...page,page:page.page.map(record)};
  },
});
// Full demo workspace snapshot, including content-free tombstones, for reconciliation.
// This is a paginated snapshot, not an incremental change feed.
export const snapshot=query({
  args:{paginationOpts:paginationOptsValidator},
  handler:async(ctx,{paginationOpts})=>{
    const user=owner();
    const page=await ctx.db.query('expenseRecords').withIndex('by_owner_id',q=>q.eq('owner',user)).paginate(boundedPage(paginationOpts));
    return {...page,page:page.page.map(record)};
  },
});
export const get=query({
  args:{id:v.string()},
  handler:async(ctx,{id})=>{
    const user=owner();validateUUID(id);
    const doc=await find(ctx,user,id);
    return doc?record(doc):null;
  },
});

// Atomic optimistic-concurrency mutation. Operation receipts and record changes
// commit together. A retry returns its original acknowledgement, never reapplies.
export const apply=mutation({
  args:{operation:expenseChangeValidator},
  handler:async(ctx,{operation}):Promise<ApplyExpenseResult>=>{
    const user=owner();
    validateExpenseChange(operation);
    const digest=await fingerprint(canonicalChange(operation));
    const receipt=await ctx.db.query('expenseOperations').withIndex('by_owner_operation',q=>q.eq('owner',user).eq('operationId',operation.operationId)).unique();
    if(receipt){
      if(receipt.fingerprint!==digest)throw new ConvexError('OPERATION_ID_REUSED');
      return {status:'applied',version:receipt.version};
    }
    const doc=await find(ctx,user,operation.id);
    const current=doc?record(doc):null;
    const next=nextCloudRecord(current,operation,new Date().toISOString());
    if(!next)return {status:'conflict',current};
    const fields={version:next.version,createdAt:next.createdAt,updatedAt:next.updatedAt,date:next.data?.date??'',data:next.data};
    if(doc)await ctx.db.patch(doc._id,fields);
    else await ctx.db.insert('expenseRecords',{owner:user,localId:next.id,...fields});
    await ctx.db.insert('expenseOperations',{owner:user,operationId:operation.operationId,fingerprint:digest,version:next.version});
    await bumpRevision(ctx,user);
    return {status:'applied',version:next.version};
  },
});

// A small reactive invalidation signal avoids subscribing to an unbounded expense list.
export const revision=query({
  args:{},
  handler:async(ctx)=>{
    const user=owner();
    const state=await ctx.db.query('expenseSyncState').withIndex('by_owner',q=>q.eq('owner',user)).unique();
    return state?.revision??0;
  },
});

async function bumpRevision(ctx:MutationCtx,user:string){
  const state=await ctx.db.query('expenseSyncState').withIndex('by_owner',q=>q.eq('owner',user)).unique();
  if(state)await ctx.db.patch(state._id,{revision:state.revision+1});
  else await ctx.db.insert('expenseSyncState',{owner:user,revision:1});
}
// Preferences are metadata: last committed change wins, without modifying historical expenses.
// Reuse operation receipts to prevent a delayed retry from reversing a newer choice.
export const setCategory=mutation({
  args:{operation:v.object({name:v.string(),enabled:v.boolean(),operationId:v.string()})},
  handler:async(ctx,{operation})=>{
    const user=owner();
    validateUUID(operation.operationId);validateCategoryName(operation.name);
    const digest=await fingerprint(JSON.stringify(['category',operation.name,operation.enabled]));
    const receipt=await ctx.db.query('expenseOperations').withIndex('by_owner_operation',q=>q.eq('owner',user).eq('operationId',operation.operationId)).unique();
    if(receipt){
      if(receipt.fingerprint!==digest)throw new ConvexError('OPERATION_ID_REUSED');
      return receipt.version;
    }
    const row=await ctx.db.query('categoryPreferences').withIndex('by_owner_name',q=>q.eq('owner',user).eq('name',operation.name)).unique();
    const version=(row?.version??0)+1;
    if(row)await ctx.db.patch(row._id,{enabled:operation.enabled,version});
    else await ctx.db.insert('categoryPreferences',{owner:user,name:operation.name,enabled:operation.enabled,version});
    await ctx.db.insert('expenseOperations',{owner:user,operationId:operation.operationId,fingerprint:digest,version});
    await bumpRevision(ctx,user);
    return version;
  },
});
export const categories=query({
  args:{paginationOpts:paginationOptsValidator},
  handler:async(ctx,{paginationOpts})=>{
    const user=owner();
    const page=await ctx.db.query('categoryPreferences').withIndex('by_owner_name',q=>q.eq('owner',user)).paginate(boundedPage(paginationOpts));
    return {...page,page:page.page.map(({name,enabled,version})=>({name,enabled,version}))};
  },
});

const nameValidator=v.object({key:v.string(),name:v.string()});
// Independent merchant catalogue. Older category-scoped records remain readable.
export const addName=mutation({
  args:{record:nameValidator},
  handler:async(ctx,{record:entry})=>{
    const user=owner();validateMerchant(entry);
    const existing=await ctx.db.query('expenseNames').withIndex('by_owner_key',q=>q.eq('owner',user).eq('key',entry.key)).first();
    if(existing)return {key:existing.key,name:existing.name};
    await ctx.db.insert('expenseNames',{owner:user,...entry});
    await bumpRevision(ctx,user);
    return entry;
  },
});
export const names=query({
  args:{paginationOpts:paginationOptsValidator},
  handler:async(ctx,{paginationOpts})=>{
    const user=owner();
    const page=await ctx.db.query('expenseNames').withIndex('by_owner_key',q=>q.eq('owner',user)).paginate(boundedPage(paginationOpts));
    // Only legacy rows can have duplicate keys. Canonicalize to earliest creation.
    const entries=await Promise.all(page.page.map(async row=>{
      const canonical=row.category===undefined?row:await ctx.db.query('expenseNames').withIndex('by_owner_key',q=>q.eq('owner',user).eq('key',row.key)).first();
      return {key:row.key,name:canonical?.name??row.name};
    }));
    return {...page,page:entries};
  },
});
