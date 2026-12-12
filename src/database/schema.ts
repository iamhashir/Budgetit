export { expenseTitle, isValidTitle, CATEGORIES, categoryOptions, normalizeCategory, isValidCategory, type BuiltinCategory, parseAmountCents, validateExpense, type Category, type Expense, type ExpenseInput } from '../../shared/expense';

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

export const UPGRADE_V4_SQL=`
  ALTER TABLE expenses ADD COLUMN title TEXT NOT NULL DEFAULT '' CHECK(length(title)<=80);
  ALTER TABLE expense_draft ADD COLUMN title TEXT NOT NULL DEFAULT '' CHECK(length(title)<=80);
  CREATE TABLE IF NOT EXISTS category_preferences (
    name TEXT PRIMARY KEY NOT NULL, enabled INTEGER NOT NULL CHECK(enabled IN (0,1)),
    version INTEGER NOT NULL DEFAULT 0, pending_id TEXT
  );
`;

export const UPGRADE_V5_SQL=`
  CREATE TABLE IF NOT EXISTS expense_names (
    category TEXT NOT NULL, key TEXT NOT NULL, name TEXT NOT NULL,
    pending INTEGER NOT NULL CHECK(pending IN (0,1)),
    PRIMARY KEY(category,key)
  );
  CREATE INDEX IF NOT EXISTS expense_names_pending ON expense_names(pending,category,key);
`;

export const UPGRADE_V6_SQL=`
  CREATE TABLE IF NOT EXISTS merchants (
    key TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL,
    pending INTEGER NOT NULL CHECK(pending IN (0,1))
  );
  CREATE INDEX IF NOT EXISTS merchants_pending ON merchants(pending,key);
  INSERT OR IGNORE INTO merchants(key,name,pending)
    SELECT key,name,1 FROM expense_names ORDER BY key,category;
  DROP TABLE expense_names;
  CREATE INDEX IF NOT EXISTS expenses_merchant_recent ON expenses(updated_at DESC) WHERE title<>'';
`;
