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
