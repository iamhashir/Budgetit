import { CATEGORIES, type Category, type Expense } from '../database/schema';

export type ExpenseDraft={amount:string;category:Category;date:string;note:string};
export function validateDraft(draft: ExpenseDraft): boolean {
  return /^\d{0,10}(?:\.\d{0,2})?$/.test(draft.amount) && CATEGORIES.includes(draft.category) && /^\d{4}-\d{2}-\d{2}$/.test(draft.date) && draft.note.length<=160;
}
export function recentAmounts(expenses: readonly Pick<Expense,'amountCents'>[], limit=3): string[] {
  return [...new Set(expenses.map(e=>e.amountCents).filter(cents=>Number.isSafeInteger(cents)&&cents>0))].slice(0,limit).map(cents=>(cents/100).toFixed(2));
}
