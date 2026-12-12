const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {load}=require('./loadTypeScript.cjs');
const {nextCloudRecord,validateExpenseChange,validateDateRange,canonicalChange}=load(path.resolve(__dirname,'../shared/cloudExpense.ts'));
const id='12345678-1234-4234-8234-123456789abc';
const operationId='12345678-1234-4234-8234-123456789def';
const time='2026-12-12T12:00:00.000Z';
const data={amountCents:2550,currency:'AED',category:'Food',date:'2026-12-12',note:'Lunch'};
const create={id,operationId,expectedVersion:0,change:{kind:'put',data,createdAt:time}};
test('create preserves local identity and rejects stale creates',()=>{
 const record=nextCloudRecord(null,create,time);
 assert.equal(record.id,id);assert.equal(record.version,1);assert.equal(record.data.amountCents,2550);
 assert.equal(nextCloudRecord(record,create,time),null);
});
test('edit, tombstone and explicit restore require matching versions',()=>{
 const first=nextCloudRecord(null,create,time);
 const edited=nextCloudRecord(first,{...create,expectedVersion:1,change:{...create.change,data:{...data,amountCents:2600}}},time);
 assert.equal(edited.version,2);
 const deleted=nextCloudRecord(edited,{id,operationId,expectedVersion:2,change:{kind:'delete'}},time);
 assert.equal(deleted.version,3);assert.equal(deleted.data,null);
 assert.equal(nextCloudRecord(deleted,{...create,expectedVersion:2},time),null);
 const restored=nextCloudRecord(deleted,{...create,expectedVersion:3},time);
 assert.equal(restored.version,4);assert.equal(restored.createdAt,time);
});
test('validation rejects invalid IDs, noninteger money, dates and versions',()=>{
 for(const op of [{...create,id:'bad'},{...create,expectedVersion:-1},{...create,expectedVersion:0.5},{...create,change:{kind:'delete'}},{...create,change:{...create.change,createdAt:'invalid'}},{...create,change:{...create.change,data:{...data,amountCents:1.5}}},{...create,change:{...create.change,data:{...data,date:'2026-02-30'}}}])assert.throws(()=>validateExpenseChange(op));
 assert.throws(()=>validateDateRange('2026-12-31','2026-12-01'));
 assert.doesNotThrow(()=>validateDateRange('2024-02-29','2024-03-01'));
});
test('canonical operation fingerprint input distinguishes changed payload and base version',()=>{
 assert.equal(canonicalChange(create),canonicalChange({...create,change:{...create.change,data:{...data}}}));
 assert.notEqual(canonicalChange(create),canonicalChange({...create,expectedVersion:1}));
 assert.notEqual(canonicalChange(create),canonicalChange({...create,change:{...create.change,data:{...data,note:'Other'}}}));
});

// Exercise the real handler bodies against a small in-memory DB adapter.
// This is not a deployed Convex runtime or a test of transaction atomicity.
const handlers=load(path.resolve(__dirname,'../convex/expenseSync.ts'),{'./model':{query:x=>x,mutation:x=>x}});
function memoryDb(){
 const tables={expenseRecords:[],expenseOperations:[],expenseSyncState:[],categoryPreferences:[],expenseNames:[]};
 let seq=0;
 return {
   query(table){
     let matches=tables[table];
     const chain={
       withIndex(_index,select){
         const q={eq(k,v){matches=matches.filter(row=>row[k]===v);return q;},gte(k,v){matches=matches.filter(row=>row[k]>=v);return q;},lte(k,v){matches=matches.filter(row=>row[k]<=v);return q;}};
         select(q);return chain;
       },
       order(){return chain;},
       async first(){return matches[0]??null;},
       async unique(){if(matches.length>1)throw Error('Not unique');return matches[0]??null;},
       async paginate(opts){assert.equal(opts.maximumRowsRead,1000);assert.equal(opts.maximumBytesRead,1_000_000);return {page:matches.slice(0,opts.numItems),isDone:matches.length<=opts.numItems,continueCursor:''};},
     };
     return chain;
   },
   async insert(table,fields){const _id=String(++seq);tables[table].push({_id,...fields});return _id;},
   async patch(id,fields){const row=Object.values(tables).flat().find(row=>row._id===id);if(!row)throw Error('Missing row');Object.assign(row,fields);},
 };
}
const ctx=db=>({db});
test('demo API is disabled by default; enabled devices share one workspace',async()=>{
 const db=memoryDb(),a=ctx(db),b=ctx(db),paginationOpts={numItems:50,cursor:null};
 delete process.env.BUDGETIT_ENABLE_UNAUTHENTICATED_DEMO;
 await assert.rejects(handlers.apply.handler(a,{operation:create}),/DEMO_SYNC_DISABLED/);
 await assert.rejects(handlers.get.handler(a,{id}),/DEMO_SYNC_DISABLED/);
 await assert.rejects(handlers.snapshot.handler(a,{paginationOpts}),/DEMO_SYNC_DISABLED/);
 await assert.rejects(handlers.listByDate.handler(a,{start:'2026-12-01',end:'2026-12-31',paginationOpts}),/DEMO_SYNC_DISABLED/);
 await assert.rejects(handlers.revision.handler(a,{}),/DEMO_SYNC_DISABLED/);
 process.env.BUDGETIT_ENABLE_UNAUTHENTICATED_DEMO='1';
 await db.insert('expenseRecords',{owner:'legacy-owner',localId:id,version:99,createdAt:time,updatedAt:time,date:data.date,data});
 assert.equal(await handlers.get.handler(a,{id}),null);
 assert.equal(await handlers.revision.handler(a,{}),0);
 assert.deepEqual(await handlers.apply.handler(a,{operation:create}),{status:'applied',version:1});
 assert.equal((await handlers.get.handler(b,{id})).data.amountCents,2550);
 assert.equal((await handlers.snapshot.handler(b,{paginationOpts})).page.length,1);
 assert.equal(await handlers.revision.handler(b,{}),1);
});
test('handler acknowledges duplicate operations and preserves conflict versions',async()=>{
 process.env.BUDGETIT_ENABLE_UNAUTHENTICATED_DEMO='1';
 const db=memoryDb(),a=ctx(db),paginationOpts={numItems:50,cursor:null};
 assert.deepEqual(await handlers.apply.handler(a,{operation:create}),{status:'applied',version:1});
 assert.deepEqual(await handlers.apply.handler(a,{operation:create}),{status:'applied',version:1});
 await assert.rejects(handlers.apply.handler(a,{operation:{...create,change:{...create.change,data:{...data,amountCents:100}}}}),/OPERATION_ID_REUSED/);
 const deleteOp={id,operationId:'12345678-1234-4234-8234-123456789eee',expectedVersion:1,change:{kind:'delete'}};
 assert.deepEqual(await handlers.apply.handler(a,{operation:deleteOp}),{status:'applied',version:2});
 assert.deepEqual(await handlers.apply.handler(a,{operation:create}),{status:'applied',version:1});
 assert.equal((await handlers.get.handler(a,{id})).data,null);
 assert.equal(await handlers.revision.handler(a,{}),2);
 assert.deepEqual((await handlers.listByDate.handler(a,{start:'2026-12-01',end:'2026-12-31',paginationOpts})).page,[]);
 assert.equal((await handlers.snapshot.handler(a,{paginationOpts})).page[0].version,2);
 const stale={...create,operationId:'12345678-1234-4234-8234-123456789fff',expectedVersion:1};
 assert.equal((await handlers.apply.handler(a,{operation:stale})).status,'conflict');
});

test('pagination limits are server owned and invalid ranges are rejected',async()=>{
 process.env.BUDGETIT_ENABLE_UNAUTHENTICATED_DEMO='1';
 const db=memoryDb(),a=ctx(db);
 await handlers.apply.handler(a,{operation:create});
 const paginationOpts={numItems:50,cursor:null,maximumRowsRead:9999999,maximumBytesRead:9999999};
 assert.equal((await handlers.snapshot.handler(a,{paginationOpts})).page.length,1);
 assert.equal((await handlers.listByDate.handler(a,{start:'2026-12-01',end:'2026-12-31',paginationOpts})).page.length,1);
 for(const numItems of [0,-1,101,0.5,NaN,Infinity]){
  await assert.rejects(handlers.snapshot.handler(a,{paginationOpts:{numItems,cursor:null}}),/INVALID_PAGE_SIZE/);
 }
 await assert.rejects(handlers.listByDate.handler(a,{start:'2026-12-31',end:'2026-12-01',paginationOpts}),/Invalid date range/);
});
test('lowercase canonical IDs are required',()=>{
 assert.throws(()=>validateExpenseChange({...create,id:'12345678-1234-4234-8234-123456789ABC'}),/Invalid record or operation ID/);
});

test('custom categories normalize consistently and retain legacy labels',()=>{
 const {normalizeCategory,isValidCategory,categoryOptions}=load(path.resolve(__dirname,'../shared/expense.ts'));
 assert.equal(normalizeCategory('  tRAVEL  '),'Travel');
 assert.equal(normalizeCategory('FOOD'),'Food');
 assert.equal(normalizeCategory('Car   maintenance'),'Car maintenance');
 assert.equal(normalizeCategory(''),null);
 assert.equal(normalizeCategory('a'.repeat(33)),null);
 assert.equal(normalizeCategory('one\ntwo'),null);
 assert.equal(isValidCategory('Travel'),true);
 assert.equal(isValidCategory('travel'),false);
 assert.equal(isValidCategory('Other'),true);
 assert.equal(categoryOptions([]).includes('Other'),false);
 assert.equal(categoryOptions(['Other','Travel'],'Travel').filter(c=>c==='Travel').length,1);
 assert.equal(categoryOptions(['Other']).includes('Other'),true);
 assert.doesNotThrow(()=>validateExpenseChange({...create,change:{...create.change,data:{...data,category:'Travel'}}}));
});

test('category preferences sync, retain history, and retry idempotently',async()=>{
 process.env.BUDGETIT_ENABLE_UNAUTHENTICATED_DEMO='1';
 const a=ctx(memoryDb()),paginationOpts={numItems:50,cursor:null};
 await handlers.apply.handler(a,{operation:create});
 const add={name:'Food',enabled:true,operationId:'12345678-1234-4234-8234-123456789aaa'};
 const remove={...add,enabled:false,operationId:'12345678-1234-4234-8234-123456789bbb'};
 assert.equal(await handlers.setCategory.handler(a,{operation:add}),1);
 assert.equal(await handlers.setCategory.handler(a,{operation:remove}),2);
 assert.equal(await handlers.setCategory.handler(a,{operation:add}),1);
 assert.deepEqual((await handlers.categories.handler(a,{paginationOpts})).page,[{name:'Food',enabled:false,version:2}]);
 assert.equal((await handlers.get.handler(a,{id})).data.category,'Food');
 assert.equal(await handlers.revision.handler(a,{}),3);
});
test('title is optional for legacy payloads and fingerprint remains stable',()=>{
 assert.equal(canonicalChange(create),JSON.stringify([id,0,'put',2550,'AED','Food','2026-12-12','Lunch',time]));
 const titled={...create,change:{...create.change,data:{...data,title:'Lunch'}}};
 assert.notEqual(canonicalChange(titled),canonicalChange(create));
 const first=nextCloudRecord(null,titled,time);
 const edited=nextCloudRecord(first,{...create,expectedVersion:1},time);
 assert.equal(edited.data.title,'Lunch');
 assert.throws(()=>validateExpenseChange({...titled,change:{...titled.change,data:{...data,title:'a'.repeat(81)}}}));
});


test('merchant catalogue is global, idempotent and accepts legacy names',async()=>{
 process.env.BUDGETIT_ENABLE_UNAUTHENTICATED_DEMO='1';
 const db=memoryDb(),a=ctx(db),paginationOpts={numItems:50,cursor:null};
 const entry={key:'day to day llc',name:'Day to Day LLC'};
 assert.deepEqual(await handlers.addName.handler(a,{record:entry}),entry);
 assert.deepEqual(await handlers.addName.handler(a,{record:{...entry,name:'day to day llc'}}),entry);
 assert.equal(await handlers.revision.handler(a,{}),1);
 await db.insert('expenseNames',{owner:'budgetit-demo-v1',category:'Shopping',key:'old shop',name:'Old Shop'});
 await db.insert('expenseNames',{owner:'budgetit-demo-v1',category:'Food',key:'old shop',name:'old shop'});
 assert.deepEqual(await handlers.addName.handler(a,{record:{key:'old shop',name:'Old shop'}}),{key:'old shop',name:'Old Shop'});
 assert.deepEqual((await handlers.names.handler(a,{paginationOpts})).page.filter(x=>x.key==='old shop').map(x=>x.name),['Old Shop','Old Shop']);
 await assert.rejects(handlers.addName.handler(a,{record:{...entry,key:'bad'}}),/Invalid merchant/);
});
test('merchant category suggestion respects active categories and preserves manual choice',()=>{
 const {suggestedCategory,merchantSuggestions}=load(path.resolve(__dirname,'../shared/merchant.ts'));
 const entry={key:'day to day',name:'Day to Day',category:'Shopping'};
 assert.equal(suggestedCategory(entry,['Food','Shopping'],'',''),'Shopping');
 assert.equal(suggestedCategory(entry,['Food'],'',''),'');
 assert.equal(suggestedCategory(entry,['Food','Shopping'],'DAY TO DAY','Food'),'Food');
 assert.equal(merchantSuggestions([], [{title:'Day to Day',category:'Food'},{title:'DAY TO DAY',category:'Shopping'}])[0].category,'Food');
});
