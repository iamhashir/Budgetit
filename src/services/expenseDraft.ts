import { isValidTitle, isValidCategory, isValidDateKey, type Category, type Expense } from '../../shared/expense';

export type ExpenseDraft={amount:string;category:Category;date:string;note:string;title?:string};
export function validateDraft(draft: ExpenseDraft): boolean {
  return /^\d{0,10}(?:\.\d{0,2})?$/.test(draft.amount) && (draft.category===''||isValidCategory(draft.category)) && isValidDateKey(draft.date) && draft.note.length<=160 && isValidTitle(draft.title??'');
}
export function recentAmounts(expenses: readonly Pick<Expense,'amountCents'>[], limit=3): string[] {
  return [...new Set(expenses.map(e=>e.amountCents).filter(cents=>Number.isSafeInteger(cents)&&cents>0))].slice(0,limit).map(cents=>(cents/100).toFixed(2));
}
