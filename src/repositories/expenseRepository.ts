import { randomUUID } from 'expo-crypto';
import { getDatabase } from '../database/client';
import { validateExpense, type Expense, type ExpenseInput } from '../database/schema';

const columns = 'id, amount_cents AS amountCents, currency, category, expense_date AS date, note, created_at AS createdAt, updated_at AS updatedAt';

export const expenseRepository = {
  async add(input: ExpenseInput): Promise<Expense> {
    validateExpense(input);
    const db = await getDatabase();
    const now = new Date().toISOString();
    const expense: Expense = { ...input, id: randomUUID(), createdAt: now, updatedAt: now };
    await db.runAsync(
      'INSERT INTO expenses (id, amount_cents, currency, category, expense_date, note, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      expense.id, expense.amountCents, expense.currency, expense.category, expense.date, expense.note, now, now,
    );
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
    return result.changes > 0;
  },
  async delete(id: string): Promise<boolean> {
    const db = await getDatabase();
    const result = await db.runAsync('DELETE FROM expenses WHERE id = ?', id);
    return result.changes > 0;
  },
};
