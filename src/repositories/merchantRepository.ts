import { getDatabase } from '../database/client';
import { serializeWrite } from '../database/writeQueue';
import { cloudDemoEnabled } from '../convex/config';
import { merchant,merchantSuggestions,validateMerchant,type Merchant } from '../../shared/merchant';
import { expenseRepository } from './expenseRepository';

export async function getMerchants(){
  const db=await getDatabase();
  const saved=await db.getAllAsync<Merchant>('SELECT key,name FROM merchants ORDER BY name COLLATE NOCASE');
  const history=await db.getAllAsync<{title:string;category:string}>(`SELECT title,category FROM expenses WHERE title<>'' GROUP BY title,category ORDER BY MAX(updated_at) DESC,title,category`);
  return merchantSuggestions(saved,history);
}
export async function addMerchant(name:string):Promise<Merchant>{
  const entry=merchant(name);
  if(!entry)throw new Error('Invalid merchant');
  const db=await getDatabase();
  const saved=await serializeWrite(async()=>{
    await db.runAsync('INSERT OR IGNORE INTO merchants(key,name,pending) VALUES(?,?,?)',entry.key,entry.name,cloudDemoEnabled?1:0);
    return db.getFirstAsync<Merchant>('SELECT key,name FROM merchants WHERE key=?',entry.key);
  });
  if(!saved)throw new Error('Unable to persist merchant');
  expenseRepository.invalidate();
  return saved;
}
export async function nextMerchant():Promise<Merchant|null>{
  const db=await getDatabase();
  return db.getFirstAsync<Merchant>('SELECT key,name FROM merchants WHERE pending=1 ORDER BY key LIMIT 1');
}
export async function mergeMerchants(records:readonly Merchant[]){
  const db=await getDatabase();
  let changed=false;
  await serializeWrite(()=>db.withExclusiveTransactionAsync(async tx=>{
    for(const record of records){
      validateMerchant(record);
      const result=await tx.runAsync(`INSERT INTO merchants(key,name,pending) VALUES(?,?,0)
        ON CONFLICT(key) DO UPDATE SET name=excluded.name,pending=0
        WHERE pending<>0 OR name<>excluded.name`,record.key,record.name);
      changed ||= result.changes>0;
    }
  }));
  if(changed)expenseRepository.invalidate();
}
