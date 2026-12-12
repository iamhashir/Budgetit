const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {DatabaseSync}=require('node:sqlite');
const {randomUUID}=require('node:crypto');
const {load}=require('./loadTypeScript.cjs');
const source=file=>path.resolve(__dirname,'..',file);
const {CREATE_EXPENSES_SQL,UPGRADE_V4_SQL,UPGRADE_V5_SQL,UPGRADE_V6_SQL}=load(source('src/database/schema.ts'));
const {CREATE_SYNC_SQL}=load(source('src/database/syncSchema.ts'));
const {serializeWrite}=load(source('src/database/writeQueue.ts'));
const data={amountCents:1250,currency:'AED',category:'Food',date:'2026-12-12',note:'Test'};
const time='2026-12-12T00:00:00.000Z';
function setup(enabled=true){
  const sql=new DatabaseSync(':memory:');
  sql.exec(CREATE_EXPENSES_SQL);
  if(enabled)sql.exec(CREATE_SYNC_SQL);
  sql.exec('CREATE TABLE expense_draft(id INTEGER PRIMARY KEY); INSERT INTO expense_draft VALUES(1);');
  sql.exec(UPGRADE_V4_SQL);
  sql.exec(UPGRADE_V5_SQL);
  sql.exec(UPGRADE_V6_SQL);
  const db={
    async runAsync(q,...args){return sql.prepare(q).run(...args);},
    async getFirstAsync(q,...args){return sql.prepare(q).get(...args)??null;},
    async getAllAsync(q,...args){return sql.prepare(q).all(...args);},
    async withExclusiveTransactionAsync(fn){
      sql.exec('BEGIN IMMEDIATE');
      try{await fn(db);sql.exec('COMMIT');}catch(e){sql.exec('ROLLBACK');throw e;}
    },
  };
  const config={cloudDemoEnabled:enabled};
  const outbox=load(source('src/repositories/cloudOutbox.ts'),{
    'expo-crypto':{randomUUID},'../database/client':{getDatabase:async()=>db},
    '../convex/config':config,'../database/writeQueue':{serializeWrite},
  });
  const repo=load(source('src/repositories/expenseRepository.ts'),{
    'expo-crypto':{randomUUID},'../database/client':{getDatabase:async()=>db},
    './draftRepository':{enqueueDraft:fn=>fn()},'./cloudOutbox':outbox,
    '../database/writeQueue':{serializeWrite},
  }).expenseRepository;
  const category=load(source('src/repositories/categoryRepository.ts'),{'expo-crypto':{randomUUID},'../convex/config':config,'../database/client':{getDatabase:async()=>db},'../database/writeQueue':{serializeWrite},'./expenseRepository':{expenseRepository:repo}});
  const names=load(source('src/repositories/merchantRepository.ts'),{'../convex/config':config,'../database/client':{getDatabase:async()=>db},'../database/writeQueue':{serializeWrite},'./expenseRepository':{expenseRepository:repo}});
  return {db,sql,outbox,repo,category,names};
}
test('offline mutations persist ordered operations, deletion and undo; remote records do not echo',async()=>{
  const {sql,repo,outbox}=setup();
  try{
    const expense=await repo.add(data,true);
    assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM expense_draft').get().n,0);
    assert.equal(await repo.update(expense.id,{...data,amountCents:2500}),true);
    const edited=await repo.getById(expense.id);
    assert.equal(await repo.delete(expense.id),true);
    await repo.restore(edited);
    for(let version=0;version<4;version++){
      const op=await outbox.nextCloudOperation();
      assert.equal(op.expectedVersion,version);
      assert.equal(op.change.kind,version===2?'delete':'put');
      await outbox.acknowledgeCloudOperation(op,version+1);
    }
    assert.equal(await outbox.nextCloudOperation(),null);
    const record={id:expense.id,version:5,createdAt:time,updatedAt:time,data:{...data,amountCents:3500}};
    assert.equal(await outbox.mergeCloudPage([record]),true);
    assert.equal((await repo.getById(expense.id)).amountCents,3500);
    assert.equal(await outbox.mergeCloudPage([{...record,version:4}]),false);
    assert.equal(await outbox.mergeCloudPage([{...record,version:6,data:null}]),true);
    assert.equal(await repo.getById(expense.id),null);
    assert.equal(await outbox.nextCloudOperation(),null);
  }finally{sql.close();}
});
test('conflicted record retains pending edit and does not block other expenses',async()=>{
  const {sql,repo,outbox}=setup();
  try{
    const a=await repo.add(data);
    await repo.update(a.id,{...data,amountCents:2200});
    const b=await repo.add(data);
    const op=await outbox.nextCloudOperation();
    assert.equal(op.id,a.id);
    await outbox.markCloudConflict(op);
    assert.equal((await outbox.nextCloudOperation()).id,b.id);
    assert.equal(await outbox.mergeCloudPage([{id:a.id,version:10,createdAt:time,updatedAt:time,data:{...data,amountCents:1}}]),false);
    assert.equal((await repo.getById(a.id)).amountCents,2200);
    assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM cloud_outbox').get().n,3);
  }finally{sql.close();}
});
test('queue failure rolls back expense and draft; local-only mode needs no queue tables',async()=>{
  const cloud=setup();
  try{
    cloud.sql.exec('DROP TABLE cloud_outbox');
    await assert.rejects(cloud.repo.add(data,true));
    assert.equal((await cloud.repo.getAll()).length,0);
    assert.equal(cloud.sql.prepare('SELECT COUNT(*) AS n FROM expense_draft').get().n,1);
  }finally{cloud.sql.close();}
  const local=setup(false);
  try{
    await local.repo.add(data,true);
    assert.equal((await local.repo.getAll()).length,1);
  }finally{local.sql.close();}
});

test('first cloud startup completes only after the final persisted page, including an empty snapshot',{timeout:5000},async()=>{
 for(const pages of [[{page:[],isDone:true,continueCursor:''}],[{page:[],isDone:false,continueCursor:'next'},{page:[],isDone:true,continueCursor:''}]]){
  const {db,sql,outbox}=setup();
  let pulled=0,merged=0,releaseSecond,secondRequested;
  const second=new Promise(resolve=>{releaseSecond=resolve;});
  const waiting=new Promise(resolve=>{secondRequested=resolve;});
  const client={watchQuery:()=>({onUpdate:()=>()=>{}}),query:async(name)=>{
    if(name==='categories'||name==='names')return {page:[],isDone:true,continueCursor:''};
    const index=pulled++;
    if(index===1){secondRequested();await second;}
    return pages[index];
  }};
  const {startCloudSync}=load(source('src/convex/syncWorker.ts'),{
    './client':{convexClient:client},'./expenseApi':{expenseApi:{snapshot:'snapshot',revision:'revision',categories:'categories',names:'names'}},
    '../database/client':{getDatabase:async()=>db},'../database/writeQueue':{serializeWrite},
    '../repositories/expenseRepository':{expenseRepository:{subscribe:()=>()=>{},invalidate:()=>{}}},
    '../repositories/categoryRepository':{nextCategoryOperation:async()=>null,acknowledgeCategory:async()=>{},mergeCategoryPage:async()=>{}},
    '../repositories/merchantRepository':{nextMerchant:async()=>null,mergeMerchants:async()=>{}},
    '../repositories/cloudOutbox':{...outbox,mergeCloudPage:async page=>{merged++;return outbox.mergeCloudPage(page);}},
  });
  let ready;
  const completed=new Promise(resolve=>{ready=resolve;});
  const stop=startCloudSync(ready);
  try{
    if(pages.length===2){
      await waiting;
      assert.equal(merged,1);
      assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM cloud_bootstrap').get().n,0);
      releaseSecond();
    }
    await completed;
    assert.equal(merged,pages.length);
    assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM cloud_bootstrap').get().n,1);
  }finally{stop();sql.close();}
 }
});

test('custom expense categories persist locally and arrive from cloud without echo',async()=>{
 const {sql,repo,outbox}=setup();
 try{
  const expense=await repo.add({...data,category:'Travel'});
  assert.deepEqual(await repo.getCategories(),['Travel']);
  const op=await outbox.nextCloudOperation();
  assert.equal(op.change.data.category,'Travel');
  await outbox.acknowledgeCloudOperation(op,1);
  await outbox.mergeCloudPage([{id:expense.id,version:2,createdAt:time,updatedAt:time,data:{...data,category:'Rent'}}]);
  assert.deepEqual(await repo.getCategories(),['Rent']);
  assert.equal(await outbox.nextCloudOperation(),null);
 }finally{sql.close();}
});
test('SQLite v2 migrates existing Other, drafts and cloud queue without losing data',async()=>{
 const {DatabaseSync}=require('node:sqlite');
 const sql=new DatabaseSync(':memory:');
 try{
  sql.exec(CREATE_EXPENSES_SQL.replace('CHECK (length(category) BETWEEN 1 AND 32)',"CHECK (category IN ('Food','Transport','Shopping','Bills','Health','Other'))"));
  sql.exec(CREATE_SYNC_SQL);
  sql.exec("CREATE TABLE expense_draft(id INTEGER PRIMARY KEY,category TEXT); INSERT INTO expense_draft VALUES(1,'Other'); PRAGMA user_version=2;");
  sql.prepare('INSERT INTO expenses VALUES(?,?,?,?,?,?,?,?)').run('old',100,'AED','Other','2026-12-12','original',time,time);
  sql.exec("INSERT INTO cloud_versions VALUES('old',1); INSERT INTO cloud_outbox(operation_id,expense_id,expected_version,payload) VALUES('queued','old',1,'{}');");
  const {migrateDatabase}=load(source('src/database/migrations.ts'));
  await migrateDatabase({execAsync:async q=>sql.exec(q),getFirstAsync:async q=>sql.prepare(q).get()});
  assert.equal(sql.prepare('PRAGMA user_version').get().user_version,6);
  assert.equal(sql.prepare('SELECT category FROM expenses WHERE id=?').get('old').category,'Other');
  assert.equal(sql.prepare('SELECT category FROM expense_draft').get().category,'Other');
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM cloud_outbox').get().n,1);
  assert.equal(sql.prepare('SELECT version FROM cloud_versions').get().version,1);
  sql.prepare('INSERT INTO expenses(id,amount_cents,currency,category,expense_date,note,created_at,updated_at,title) VALUES(?,?,?,?,?,?,?,?,?)').run('new',200,'AED','Travel','2026-12-12','',time,time,'Trip');
  assert.equal(sql.prepare('SELECT title FROM expenses WHERE id=?').get('old').title,'');
  assert.equal(sql.prepare('SELECT title FROM expense_draft').get().title,'');
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM expenses').get().n,2);
 }finally{sql.close();}
});

test('category management persists unused categories and hides removed categories without deleting history',async()=>{
 const {sql,repo,category}=setup();
 try{
  const expense=await repo.add({...data,title:'Lunch at work'});
  assert.equal((await repo.getById(expense.id)).title,'Lunch at work');
  await category.setCategoryEnabled('Travel',true);
  assert.ok((await category.getActiveCategories()).includes('Travel'));
  const add=await category.nextCategoryOperation();
  await category.setCategoryEnabled('Travel',false);
  await category.acknowledgeCategory(add,1);
  const remove=await category.nextCategoryOperation();
  assert.equal(remove.enabled,false);
  assert.notEqual(remove.operationId,add.operationId);
  await category.mergeCategoryPage([{name:'Travel',enabled:true,version:2}]);
  assert.ok(!(await category.getActiveCategories()).includes('Travel'));
  await category.acknowledgeCategory(remove,3);
  await category.mergeCategoryPage([{name:'Travel',enabled:true,version:2}]);
  assert.ok(!(await category.getActiveCategories()).includes('Travel'));
  await category.mergeCategoryPage([{name:'Travel',enabled:true,version:4}]);
  assert.ok((await category.getActiveCategories()).includes('Travel'));
  await category.setCategoryEnabled('Food',false);
  assert.ok(!(await category.getActiveCategories()).includes('Food'));
  assert.equal((await repo.getById(expense.id)).category,'Food');
 }finally{sql.close();}
});
test('titles are queued, edited and received from the cloud',async()=>{
 const {sql,repo,outbox}=setup();
 try{
  const expense=await repo.add({...data,title:'Lunch'});
  const op=await outbox.nextCloudOperation();
  assert.equal(op.change.data.title,'Lunch');
  await outbox.acknowledgeCloudOperation(op,1);
  await repo.update(expense.id,{...data,title:'Team lunch'});
  const edited=await outbox.nextCloudOperation();
  assert.equal(edited.change.data.title,'Team lunch');
  await outbox.acknowledgeCloudOperation(edited,2);
  await outbox.mergeCloudPage([{id:expense.id,version:3,createdAt:time,updatedAt:time,data:{...data,title:'Client lunch'}}]);
  assert.equal((await repo.getById(expense.id)).title,'Client lunch');
 }finally{sql.close();}
});


test('merchants persist without expenses, deduplicate globally, and suggest the most recent category',async()=>{
 const {sql,repo,names}=setup();
 try{
  const a=await names.addMerchant('Day to Day LLC');
  const b=await names.addMerchant('day   to day llc');
  assert.deepEqual(a,b);
  assert.equal(a.name,'Day to Day LLC');
  assert.equal((await repo.getAll()).length,0);
  assert.equal((await names.getMerchants()).length,1);
  await names.mergeMerchants([{...a,name:'Day To Day LLC'}]);
  assert.equal(await names.nextMerchant(),null);
  await repo.add({...data,category:'Shopping',title:'Day to Day LLC'});
  assert.equal((await names.getMerchants())[0].category,'Shopping');
  await repo.add({...data,category:'Food',title:'Carrefour'});
  assert.equal((await names.getMerchants()).length,2);
  assert.equal((await names.getMerchants()).find(x=>x.key===a.key).name,'Day To Day LLC');
  await assert.rejects(names.addMerchant('   '));
 }finally{sql.close();}
});
test('v5 migration deduplicates previously scoped names without losing historical expenses',async()=>{
 const sql=new DatabaseSync(':memory:');
 try{
  sql.exec(CREATE_EXPENSES_SQL);
  sql.exec("CREATE TABLE expense_draft(id INTEGER PRIMARY KEY); PRAGMA user_version=5;");
  sql.exec(UPGRADE_V4_SQL);sql.exec(UPGRADE_V5_SQL);
  sql.exec("INSERT INTO expense_names VALUES('Shopping','day to day','Day to Day',1),('Food','day to day','day to day',0)");
  const {migrateDatabase}=load(source('src/database/migrations.ts'));
  await migrateDatabase({execAsync:async q=>sql.exec(q),getFirstAsync:async q=>sql.prepare(q).get()});
  assert.equal(sql.prepare('PRAGMA user_version').get().user_version,6);
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM merchants').get().n,1);
  assert.equal(sql.prepare('SELECT pending FROM merchants').get().pending,1);
 }finally{sql.close();}
});
