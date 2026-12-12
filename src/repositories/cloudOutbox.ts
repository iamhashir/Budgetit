import type { SQLiteDatabase } from 'expo-sqlite';
import { randomUUID } from 'expo-crypto';
import { serializeWrite } from '../database/writeQueue';
import { getDatabase } from '../database/client';
import { cloudDemoEnabled } from '../convex/config';
import { validateExpenseChange,type ExpenseChange,type CloudExpenseRecord } from '../../shared/cloudExpense';

type OutboxRow={seq:number;operation_id:string;expense_id:string;expected_version:number;payload:string};
export async function enqueueCloudChange(db:SQLiteDatabase,id:string,change:ExpenseChange['change']){
  if(!cloudDemoEnabled)return;
  const pending=await db.getFirstAsync<{expected_version:number}>('SELECT expected_version FROM cloud_outbox WHERE expense_id=? ORDER BY seq DESC LIMIT 1',id);
  const known=await db.getFirstAsync<{version:number}>('SELECT version FROM cloud_versions WHERE id=?',id);
  const operation:ExpenseChange={id,operationId:randomUUID(),expectedVersion:pending?pending.expected_version+1:known?.version??0,change};
  validateExpenseChange(operation);
  await db.runAsync('INSERT INTO cloud_outbox(operation_id,expense_id,expected_version,payload) VALUES(?,?,?,?)',operation.operationId,id,operation.expectedVersion,JSON.stringify(operation));
}

export async function nextCloudOperation():Promise<ExpenseChange|null>{
  const db=await getDatabase();
  // A conflict blocks this expense only, not unrelated queued work.
  const row=await db.getFirstAsync<OutboxRow>(`SELECT * FROM cloud_outbox AS o WHERE conflicted=0 AND NOT EXISTS (
    SELECT 1 FROM cloud_outbox AS earlier WHERE earlier.expense_id=o.expense_id AND earlier.seq<o.seq
  ) ORDER BY seq LIMIT 1`);
  if(!row)return null;
  const operation:ExpenseChange=JSON.parse(row.payload);
  validateExpenseChange(operation);
  if(operation.id!==row.expense_id||operation.operationId!==row.operation_id||operation.expectedVersion!==row.expected_version)throw new Error('Invalid queued operation');
  return operation;
}

async function rememberVersion(db:SQLiteDatabase,id:string,version:number){
  await db.runAsync('INSERT INTO cloud_versions(id,version) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET version=MAX(version,excluded.version)',id,version);
}
export async function acknowledgeCloudOperation(operation:ExpenseChange,version:number){
  if(version!==operation.expectedVersion+1)throw new Error('Invalid cloud acknowledgement');
  const db=await getDatabase();
  await serializeWrite(()=>db.withExclusiveTransactionAsync(async tx=>{
    await rememberVersion(tx,operation.id,version);
    await tx.runAsync('DELETE FROM cloud_outbox WHERE operation_id=?',operation.operationId);
  }));
}
export async function markCloudConflict(operation:ExpenseChange){
  const db=await getDatabase();
  await serializeWrite(()=>db.runAsync('UPDATE cloud_outbox SET conflicted=1 WHERE operation_id=?',operation.operationId));
}

// Import records individually. Absence from a page is never treated as deletion.
// Pending local edits are preserved even when another device changes the same record.
export async function mergeCloudPage(records:readonly CloudExpenseRecord[]):Promise<boolean>{
  const db=await getDatabase();
  let changed=false;
  await serializeWrite(()=>db.withExclusiveTransactionAsync(async tx=>{
    for(const record of records){
      const pending=await tx.getFirstAsync('SELECT 1 FROM cloud_outbox WHERE expense_id=? LIMIT 1',record.id);
      if(pending)continue;
      const known=await tx.getFirstAsync<{version:number}>('SELECT version FROM cloud_versions WHERE id=?',record.id);
      if(known&&known.version>=record.version)continue;
      if(record.data){
        const d=record.data;
        await tx.runAsync(`INSERT INTO expenses(id,amount_cents,currency,category,expense_date,note,created_at,updated_at,title)
          VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET amount_cents=excluded.amount_cents,currency=excluded.currency,
          category=excluded.category,expense_date=excluded.expense_date,note=excluded.note,created_at=excluded.created_at,updated_at=excluded.updated_at,title=excluded.title`,
          record.id,d.amountCents,d.currency,d.category,d.date,d.note,record.createdAt,record.updatedAt,d.title??'');
      }else await tx.runAsync('DELETE FROM expenses WHERE id=?',record.id);
      await rememberVersion(tx,record.id,record.version);
      changed=true;
    }
  }));
  return changed;
}
