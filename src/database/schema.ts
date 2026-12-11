export const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Other'] as const;
export type Category = (typeof CATEGORIES)[number];
export type ExpenseInput = {
  amountCents: number;
  currency: 'AED';
  category: Category;
  date: string;
  note: string;
};
export type Expense = ExpenseInput & { id: string; createdAt: string; updatedAt: string };

export function parseAmountCents(value: string): number | null {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!match) return null;
  const cents = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  return Number.isSafeInteger(cents) && cents > 0 && cents <= 100_000_000_000 ? cents : null;
}

export function validateExpense(input: ExpenseInput): void {
  if (!Number.isSafeInteger(input.amountCents) || input.amountCents <= 0 || input.amountCents > 100_000_000_000) throw new Error('Invalid amount');
  if (input.currency !== 'AED' || !CATEGORIES.includes(input.category)) throw new Error('Invalid currency or category');
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.date);
  if (!match) throw new Error('Invalid date');
  const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (year < 1900 || date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) throw new Error('Invalid date');
  if (input.note.length > 160) throw new Error('Note too long');
}

export const CREATE_EXPENSES_SQL = `
  CREATE TABLE IF NOT EXISTS expenses (
    id TEXT PRIMARY KEY NOT NULL,
    amount_cents INTEGER NOT NULL CHECK (typeof(amount_cents) = 'integer' AND amount_cents > 0 AND amount_cents <= 100000000000),
    currency TEXT NOT NULL CHECK (currency = 'AED'),
    category TEXT NOT NULL CHECK (category IN ('Food','Transport','Shopping','Bills','Health','Other')),
    expense_date TEXT NOT NULL,
    note TEXT NOT NULL CHECK (length(note) <= 160),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS expenses_created_at ON expenses(created_at DESC, id DESC);
`;
