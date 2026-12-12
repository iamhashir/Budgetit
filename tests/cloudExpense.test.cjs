const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
function load(file){
 const source=fs.readFileSync(file,'utf8');
 const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const module={exports:{}};
 new Function('require','module','exports',compiled)(name=>name.startsWith('.')?load(path.resolve(path.dirname(file),name+'.ts')):require(name),module,module.exports);
 return module.exports;
}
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

// Exercise the real handler bodies against a small in-memory DB/auth adapter.
// This is not a deployed Convex runtime or a test of transaction atomicity.
function loadHandler(file){
 const compiled=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const module={exports:{}};
 const localRequire=name=>name==='./model'?{query:x=>x,mutation:x=>x}:name.startsWith('.')?load(path.resolve(path.dirname(file),name+'.ts')):require(name);
 new Function('require','module','exports',compiled)(localRequire,module,module.exports);
 return module.exports;
}
const handlers=loadHandler(path.resolve(__dirname,'../convex/expenseSync.ts'));
function memoryDb(){
 const tables={expenseRecords:[],expenseOperations:[]};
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
       async unique(){if(matches.length>1)throw Error('Not unique');return matches[0]??null;},
       async paginate(opts){assert.equal(opts.maximumRowsRead,1000);assert.equal(opts.maximumBytesRead,1_000_000);return {page:matches.slice(0,opts.numItems),isDone:matches.length<=opts.numItems,continueCursor:''};},
     };
     return chain;
   },
   async insert(table,fields){const _id=String(++seq);tables[table].push({_id,...fields});return _id;},
   async patch(id,fields){const row=tables.expenseRecords.find(row=>row._id===id);if(!row)throw Error('Missing row');Object.assign(row,fields);},
 };
}
const ctx=(db,identity)=>({db,auth:{getUserIdentity:async()=>identity?{tokenIdentifier:identity}:null}});
test('public cloud handlers reject anonymous requests and isolate owners',async()=>{
 const db=memoryDb(),anon=ctx(db,null),a=ctx(db,'issuer|alice'),b=ctx(db,'issuer|bob');
 const paginationOpts={numItems:50,cursor:null};
 await assert.rejects(handlers.apply.handler(anon,{operation:create}),/UNAUTHENTICATED/);
 await assert.rejects(handlers.get.handler(anon,{id}),/UNAUTHENTICATED/);
 await assert.rejects(handlers.snapshot.handler(anon,{paginationOpts}),/UNAUTHENTICATED/);
 await assert.rejects(handlers.listByDate.handler(anon,{start:'2026-12-01',end:'2026-12-31',paginationOpts}),/UNAUTHENTICATED/);
 assert.deepEqual(await handlers.apply.handler(a,{operation:create}),{status:'applied',version:1});
 assert.equal(await handlers.get.handler(b,{id}),null);
 assert.deepEqual((await handlers.snapshot.handler(b,{paginationOpts})).page,[]);
 assert.deepEqual((await handlers.listByDate.handler(b,{start:'2026-12-01',end:'2026-12-31',paginationOpts})).page,[]);
 assert.deepEqual(await handlers.apply.handler(b,{operation:{...create,expectedVersion:1}}),{status:'conflict',current:null});
 assert.deepEqual(await handlers.apply.handler(b,{operation:{...create,change:{...create.change,data:{...data,amountCents:100}}}}),{status:'applied',version:1});
 assert.equal((await handlers.get.handler(a,{id})).data.amountCents,2550);
 assert.equal((await handlers.get.handler(b,{id})).data.amountCents,100);
});
test('handler acknowledges duplicate operations and preserves conflict versions',async()=>{
 const db=memoryDb(),a=ctx(db,'issuer|alice'),paginationOpts={numItems:50,cursor:null};
 assert.deepEqual(await handlers.apply.handler(a,{operation:create}),{status:'applied',version:1});
 assert.deepEqual(await handlers.apply.handler(a,{operation:create}),{status:'applied',version:1});
 await assert.rejects(handlers.apply.handler(a,{operation:{...create,change:{...create.change,data:{...data,amountCents:100}}}}),/OPERATION_ID_REUSED/);
 const deleteOp={id,operationId:'12345678-1234-4234-8234-123456789eee',expectedVersion:1,change:{kind:'delete'}};
 assert.deepEqual(await handlers.apply.handler(a,{operation:deleteOp}),{status:'applied',version:2});
 assert.deepEqual(await handlers.apply.handler(a,{operation:create}),{status:'applied',version:1});
 assert.equal((await handlers.get.handler(a,{id})).data,null);
 assert.deepEqual((await handlers.listByDate.handler(a,{start:'2026-12-01',end:'2026-12-31',paginationOpts})).page,[]);
 assert.equal((await handlers.snapshot.handler(a,{paginationOpts})).page[0].version,2);
 const stale={...create,operationId:'12345678-1234-4234-8234-123456789fff',expectedVersion:1};
 assert.equal((await handlers.apply.handler(a,{operation:stale})).status,'conflict');
});

test('pagination limits are server owned and invalid ranges are rejected',async()=>{
 const db=memoryDb(),a=ctx(db,'issuer|alice');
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
