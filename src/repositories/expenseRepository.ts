import { enqueueDraft } from './draftRepository';
import { randomUUID } from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';
import { getDatabase } from '../database/client';
import { validateExpense, type Expense, type ExpenseInput, type Category } from '../database/schema';
import { serializeWrite } from '../database/writeQueue';
import { enqueueCloudChange } from './cloudOutbox';

const columns = 'id, amount_cents AS amountCents, currency, category, expense_date AS date, note, created_at AS createdAt, updated_at AS updatedAt, title';
const insertSql='INSERT INTO expenses (id, amount_cents, currency, category, expense_date, note, created_at, updated_at, title) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';

let revision = 0;
const listeners = new Set<() => void>();
function notifyChanged() {
  revision++;
  for (const listener of listeners) listener();
}
async function insert(db:SQLiteDatabase,expense:Expense){
  await db.runAsync(insertSql,expense.id,expense.amountCents,expense.currency,expense.category,expense.date,expense.note,expense.createdAt,expense.updatedAt,expense.title??'');
  const {id,createdAt,updatedAt:_updatedAt,...data}=expense;
  await enqueueCloudChange(db,id,{kind:'put',data,createdAt});
}
async function write<T>(operation:(tx:SQLiteDatabase)=>Promise<T>):Promise<T>{
  const db=await getDatabase();
  let result:{value:T}|undefined;
  await serializeWrite(()=>db.withExclusiveTransactionAsync(async tx=>{result={value:await operation(tx)};}));
  if(!result)throw new Error('Expense transaction incomplete');
  notifyChanged();
  return result.value;
}

export const expenseRepository = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },
  getRevision(): number { return revision; },
  invalidate:notifyChanged,
  async getForDateRange(start: string, end: string): Promise<Expense[]> {
    const db = await getDatabase();
    return db.getAllAsync<Expense>(
      `SELECT ${columns} FROM expenses WHERE expense_date >= ? AND expense_date <= ? ORDER BY expense_date DESC, created_at DESC, id DESC`,
      start, end,
    );
  },
  async getCategories():Promise<Category[]> {
    const db=await getDatabase();
    return (await db.getAllAsync<{category:Category}>('SELECT DISTINCT category FROM expenses ORDER BY category COLLATE NOCASE')).map(row=>row.category);
  },
  async getRecent(limit=20):Promise<Expense[]> {
    const db=await getDatabase();
    return db.getAllAsync<Expense>(`SELECT ${columns} FROM expenses ORDER BY created_at DESC,id DESC LIMIT ?`,limit);
  },
  async add(input: ExpenseInput, clearDraft=false): Promise<Expense> {
    validateExpense(input);
    const now = new Date().toISOString();
    const expense: Expense = { ...input, title:input.title?.trim()??'', id: randomUUID(), createdAt: now, updatedAt: now };
    const save=()=>write(async tx=>{
      await insert(tx,expense);
      if(clearDraft)await tx.runAsync('DELETE FROM expense_draft WHERE id=1');
      return expense;
    });
    return clearDraft?enqueueDraft(save):save();
  },
  async getAll(): Promise<Expense[]> {
    const db = await getDatabase();
    return db.getAllAsync<Expense>(`SELECT ${columns} FROM expenses ORDER BY created_at DESC, id DESC`);
  },
  async getById(id: string): Promise<Expense | null> {
    const db = await getDatabase();
    return db.getFirstAsync<Expense>(`SELECT ${columns} FROM expenses WHERE id = ?`, id);
  },
  async update(id: string, input: ExpenseInput, expectedUpdatedAt?:string): Promise<boolean> {
    validateExpense(input);
    return write(async tx=>{
      const current=await tx.getFirstAsync<Expense>(`SELECT ${columns} FROM expenses WHERE id=?`,id);
      if(!current||(expectedUpdatedAt!==undefined&&current.updatedAt!==expectedUpdatedAt))return false;
      await tx.runAsync('UPDATE expenses SET amount_cents=?,currency=?,category=?,expense_date=?,note=?,title=?,updated_at=? WHERE id=?',
        input.amountCents,input.currency,input.category,input.date,input.note,input.title??current.title??'',new Date().toISOString(),id);
      await enqueueCloudChange(tx,id,{kind:'put',data:{...input,title:input.title??current.title??''},createdAt:current.createdAt});
      return true;
    });
  },
  async restore(expense: Expense): Promise<void> {
    validateExpense(expense);
    await write(tx=>insert(tx,expense));
  },
  async delete(id: string,expectedUpdatedAt?:string): Promise<boolean> {
    return write(async tx=>{
      const current=await tx.getFirstAsync<Expense>(`SELECT ${columns} FROM expenses WHERE id=?`,id);
      if(!current||(expectedUpdatedAt!==undefined&&current.updatedAt!==expectedUpdatedAt))return false;
      await tx.runAsync('DELETE FROM expenses WHERE id=?',id);
      await enqueueCloudChange(tx,id,{kind:'delete'});
      return true;
    });
  },
};
