import { getDatabase } from '../database/client';
import { serializeWrite } from '../database/writeQueue';
import { cloudDemoEnabled } from '../convex/config';
import { expenseName,validateExpenseName,type ExpenseName } from '../../shared/expenseName';
import { expenseRepository } from './expenseRepository';

export async function getExpenseNames(category:string):Promise<ExpenseName[]>{
  const db=await getDatabase();
  const saved=await db.getAllAsync<ExpenseName>('SELECT category,key,name FROM expense_names WHERE category=? ORDER BY name COLLATE NOCASE',category);
  // Existing titled expenses remain reusable, even without a catalogue entry.
  const history=await db.getAllAsync<{title:string}>(`SELECT title FROM expenses WHERE category=? AND title<>'' GROUP BY title ORDER BY MAX(updated_at) DESC`,category);
  const names=new Map(saved.map(entry=>[entry.key,entry]));
  for(const row of history){
    const entry=expenseName(category,row.title);
    if(entry&&!names.has(entry.key))names.set(entry.key,entry);
  }
  return [...names.values()];
}
export async function addExpenseName(category:string,name:string):Promise<ExpenseName>{
  const entry=expenseName(category,name);
  if(!entry)throw new Error('Invalid expense name');
  const db=await getDatabase();
  const saved=await serializeWrite(async()=>{
    await db.runAsync('INSERT OR IGNORE INTO expense_names(category,key,name,pending) VALUES(?,?,?,?)',entry.category,entry.key,entry.name,cloudDemoEnabled?1:0);
    return db.getFirstAsync<ExpenseName>('SELECT category,key,name FROM expense_names WHERE category=? AND key=?',entry.category,entry.key);
  });
  if(!saved)throw new Error('Unable to persist expense name');
  expenseRepository.invalidate();
  return saved;
}
export async function nextExpenseName():Promise<ExpenseName|null>{
  const db=await getDatabase();
  return db.getFirstAsync<ExpenseName>('SELECT category,key,name FROM expense_names WHERE pending=1 ORDER BY category,key LIMIT 1');
}
export async function mergeExpenseNames(records:readonly ExpenseName[]){
  const db=await getDatabase();
  let changed=false;
  await serializeWrite(()=>db.withExclusiveTransactionAsync(async tx=>{
    for(const record of records){
      validateExpenseName(record);
      const result=await tx.runAsync(`INSERT INTO expense_names(category,key,name,pending) VALUES(?,?,?,0)
        ON CONFLICT(category,key) DO UPDATE SET name=excluded.name,pending=0
        WHERE pending<>0 OR name<>excluded.name`,record.category,record.key,record.name);
      changed ||= result.changes>0;
    }
  }));
  if(changed)expenseRepository.invalidate();
}
