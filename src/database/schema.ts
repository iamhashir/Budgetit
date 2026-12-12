export { CATEGORIES, categoryOptions, normalizeCategory, isValidCategory, type BuiltinCategory, parseAmountCents, validateExpense, type Category, type Expense, type ExpenseInput } from '../../shared/expense';

export const CREATE_EXPENSES_SQL = `
  CREATE TABLE IF NOT EXISTS expenses (
    id TEXT PRIMARY KEY NOT NULL,
    amount_cents INTEGER NOT NULL CHECK (typeof(amount_cents) = 'integer' AND amount_cents > 0 AND amount_cents <= 100000000000),
    currency TEXT NOT NULL CHECK (currency = 'AED'),
    category TEXT NOT NULL CHECK (length(category) BETWEEN 1 AND 32),
    expense_date TEXT NOT NULL,
    note TEXT NOT NULL CHECK (length(note) <= 160),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS expenses_created_at ON expenses(created_at DESC, id DESC);
`;
