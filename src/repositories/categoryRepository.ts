import { randomUUID } from 'expo-crypto';
import { cloudDemoEnabled } from '../convex/config';
import { getDatabase } from '../database/client';
import { serializeWrite } from '../database/writeQueue';
import { activeCategories,validateCategoryName,type CategoryOperation,type CategoryPreference } from '../../shared/category';
import { expenseRepository } from './expenseRepository';

type Row={name:string;enabled:number;version:number;pending_id:string|null};
export async function getActiveCategories():Promise<string[]>{
  const db=await getDatabase();
  const rows=await db.getAllAsync<Row>('SELECT * FROM category_preferences ORDER BY name COLLATE NOCASE');
  return activeCategories(await expenseRepository.getCategories(),rows.map(r=>({...r,enabled:!!r.enabled})));
}
export async function setCategoryEnabled(name:string,enabled:boolean){
  validateCategoryName(name);
  const db=await getDatabase();
  await serializeWrite(()=>db.runAsync(`INSERT INTO category_preferences(name,enabled,pending_id) VALUES(?,?,?)
    ON CONFLICT(name) DO UPDATE SET enabled=excluded.enabled,pending_id=excluded.pending_id`,
    name,enabled?1:0,cloudDemoEnabled?randomUUID():null));
  expenseRepository.invalidate();
}
export async function nextCategoryOperation():Promise<CategoryOperation|null>{
  const db=await getDatabase();
  const row=await db.getFirstAsync<Row>('SELECT * FROM category_preferences WHERE pending_id IS NOT NULL ORDER BY name LIMIT 1');
  return row?.pending_id?{name:row.name,enabled:!!row.enabled,operationId:row.pending_id}:null;
}
export async function acknowledgeCategory(op:CategoryOperation,version:number){
  const db=await getDatabase();
  await serializeWrite(()=>db.runAsync('UPDATE category_preferences SET version=MAX(version,?),pending_id=CASE WHEN pending_id=? THEN NULL ELSE pending_id END WHERE name=?',version,op.operationId,op.name));
}
export async function mergeCategoryPage(records:readonly CategoryPreference[]){
  const db=await getDatabase();
  let changed=false;
  await serializeWrite(()=>db.withExclusiveTransactionAsync(async tx=>{
    for(const r of records){
      validateCategoryName(r.name);
      const result=await tx.runAsync(`INSERT INTO category_preferences(name,enabled,version) VALUES(?,?,?)
        ON CONFLICT(name) DO UPDATE SET enabled=excluded.enabled,version=excluded.version
        WHERE pending_id IS NULL AND excluded.version>category_preferences.version`,r.name,r.enabled?1:0,r.version);
      changed ||= result.changes>0;
    }
  }));
  if(changed)expenseRepository.invalidate();
}
