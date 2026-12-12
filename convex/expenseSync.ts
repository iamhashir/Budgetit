import { paginationOptsValidator, type PaginationOptions } from 'convex/server';
import { ConvexError,v } from 'convex/values';
import { mutation,query,type QueryCtx,type MutationCtx,type ExpenseDoc } from './model';
import { expenseChangeValidator } from './validators';
import { canonicalChange,nextCloudRecord,validateDateRange,validateExpenseChange,validateUUID,type ApplyExpenseResult,type CloudExpenseRecord } from '../shared/cloudExpense';

async function owner(ctx:QueryCtx|MutationCtx):Promise<string>{
  const identity=await ctx.auth.getUserIdentity();
  if(!identity)throw new ConvexError('UNAUTHENTICATED');
  return identity.tokenIdentifier;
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

// Reactive and bounded month/date-range subscription; no anonymous reads.
export const listByDate=query({
  args:{start:v.string(),end:v.string(),paginationOpts:paginationOptsValidator},
  handler:async(ctx,{start,end,paginationOpts})=>{
    const user=await owner(ctx);
    validateDateRange(start,end);
    const page=await ctx.db.query('expenseRecords').withIndex('by_owner_date',q=>q.eq('owner',user).gte('date',start).lte('date',end)).order('desc').paginate(boundedPage(paginationOpts));
    return {...page,page:page.page.map(record)};
  },
});
// Full account snapshot, including content-free tombstones, for future reconciliation.
// This is a paginated snapshot, not an incremental change feed.
export const snapshot=query({
  args:{paginationOpts:paginationOptsValidator},
  handler:async(ctx,{paginationOpts})=>{
    const user=await owner(ctx);
    const page=await ctx.db.query('expenseRecords').withIndex('by_owner_id',q=>q.eq('owner',user)).paginate(boundedPage(paginationOpts));
    return {...page,page:page.page.map(record)};
  },
});
export const get=query({
  args:{id:v.string()},
  handler:async(ctx,{id})=>{
    const user=await owner(ctx);validateUUID(id);
    const doc=await find(ctx,user,id);
    return doc?record(doc):null;
  },
});

// Atomic optimistic-concurrency mutation. Operation receipts and record changes
// commit together. A retry returns its original acknowledgement, never reapplies.
export const apply=mutation({
  args:{operation:expenseChangeValidator},
  handler:async(ctx,{operation}):Promise<ApplyExpenseResult>=>{
    const user=await owner(ctx);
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
    return {status:'applied',version:next.version};
  },
});
