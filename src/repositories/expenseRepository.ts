import { enqueueDraft } from './draftRepository';
import { randomUUID } from 'expo-crypto';
import { getDatabase } from '../database/client';
import { validateExpense, type Expense, type ExpenseInput } from '../database/schema';

const columns = 'id, amount_cents AS amountCents, currency, category, expense_date AS date, note, created_at AS createdAt, updated_at AS updatedAt';

let revision = 0;
const listeners = new Set<() => void>();
function notifyChanged() {
  revision++;
  for (const listener of listeners) listener();
}

export const expenseRepository = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },
  getRevision(): number { return revision; },
  async getForDateRange(start: string, end: string): Promise<Expense[]> {
    const db = await getDatabase();
    return db.getAllAsync<Expense>(
      `SELECT ${columns} FROM expenses WHERE expense_date >= ? AND expense_date <= ? ORDER BY expense_date DESC, created_at DESC, id DESC`,
      start, end,
    );
  },
  async getRecent(limit=20):Promise<Expense[]> {
    const db=await getDatabase();
    return db.getAllAsync<Expense>(`SELECT ${columns} FROM expenses ORDER BY created_at DESC,id DESC LIMIT ?`,limit);
  },
  async add(input: ExpenseInput, clearDraft=false): Promise<Expense> {
    validateExpense(input);
    const db = await getDatabase();
    const now = new Date().toISOString();
    const expense: Expense = { ...input, id: randomUUID(), createdAt: now, updatedAt: now };
    const sql='INSERT INTO expenses (id, amount_cents, currency, category, expense_date, note, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
    const args=[expense.id, expense.amountCents, expense.currency, expense.category, expense.date, expense.note, now, now] as const;
    if(clearDraft){
      await enqueueDraft(async()=>{
        await db.withExclusiveTransactionAsync(async transaction=>{
          await transaction.runAsync(sql,...args);
          await transaction.runAsync('DELETE FROM expense_draft WHERE id=1');
        });
      });
    }else await db.runAsync(sql,...args);
    notifyChanged();
    return expense;
  },
  async getAll(): Promise<Expense[]> {
    const db = await getDatabase();
    return db.getAllAsync<Expense>(`SELECT ${columns} FROM expenses ORDER BY created_at DESC, id DESC`);
  },
  async getById(id: string): Promise<Expense | null> {
    const db = await getDatabase();
    return db.getFirstAsync<Expense>(`SELECT ${columns} FROM expenses WHERE id = ?`, id);
  },
  async update(id: string, input: ExpenseInput): Promise<boolean> {
    validateExpense(input);
    const db = await getDatabase();
    const result = await db.runAsync(
      'UPDATE expenses SET amount_cents = ?, currency = ?, category = ?, expense_date = ?, note = ?, updated_at = ? WHERE id = ?',
      input.amountCents, input.currency, input.category, input.date, input.note, new Date().toISOString(), id,
    );
    if (result.changes > 0) notifyChanged();
    return result.changes > 0;
  },
  async restore(expense: Expense): Promise<void> {
    validateExpense(expense);
    const db = await getDatabase();
    // Restore the original identity and timestamps; never overwrite another row.
    await db.runAsync(
      'INSERT INTO expenses (id, amount_cents, currency, category, expense_date, note, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      expense.id, expense.amountCents, expense.currency, expense.category, expense.date, expense.note, expense.createdAt, expense.updatedAt,
    );
    notifyChanged();
  },
  async delete(id: string): Promise<boolean> {
    const db = await getDatabase();
    const result = await db.runAsync('DELETE FROM expenses WHERE id = ?', id);
    if (result.changes > 0) notifyChanged();
    return result.changes > 0;
  },
};
