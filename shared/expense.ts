export const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Other'] as const;
export type BuiltinCategory = (typeof CATEGORIES)[number];
export type Category = string;

// Canonical labels keep case/spacing variants from splitting spending totals on different devices.
export function normalizeCategory(value:string):Category|null {
  if(/[\u0000-\u001f\u007f-\u009f]/.test(value))return null;
  const name=value.normalize('NFC').trim().replace(/\s+/g,' ');
  if(!name||name.length>32||!/[\p{L}\p{N}]/u.test(name))return null;
  const lower=name.toLowerCase();
  const first=lower.charAt(0);
  const upper=first.toUpperCase();
  const capitalized=upper.length===1&&upper.toLowerCase()===first?upper+lower.slice(1):lower;
  const canonical=CATEGORIES.find(c=>c.toLowerCase()===lower)??capitalized;
  return canonical.length<=32?canonical:null;
}
export function isValidCategory(value:string):boolean {
  return normalizeCategory(value)===value;
}
export function categoryOptions(saved:readonly Category[],selected?:Category):Category[]{
  const defaults=CATEGORIES.filter(c=>c!=='Other');
  return [...new Set<Category>([...defaults,...saved,...(selected?[selected]:[])])];
}
export type ExpenseInput = {
  amountCents: number;
  currency: 'AED';
  category: Category;
  date: string;
  note: string;
  title?: string;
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
  if (input.currency !== 'AED' || !isValidCategory(input.category)) throw new Error('Invalid currency or category');
  validateDateKey(input.date);
  if (!isValidTitle(input.title??'')) throw new Error('Invalid title');
  if (input.note.length > 160) throw new Error('Note too long');
}

export function isValidDateKey(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return year >= 1900 && date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function validateDateKey(value: string): void {
  if (!isValidDateKey(value)) throw new Error('Invalid date');
}

export function isValidTitle(value:string):boolean {
  return value.length<=80&&!/[\u0000-\u001f\u007f-\u009f]/.test(value);
}
export function expenseTitle(expense:Pick<Expense,'title'|'category'>):string {
  return expense.title?.trim()||expense.category;
}
