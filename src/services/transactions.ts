import type { Category, Expense } from '../database/schema';
export type TransactionSort = 'newest' | 'oldest' | 'highest';
export function filterTransactions(expenses: readonly Expense[], query: string, category: Category | null, sort: TransactionSort, day?:string|null): Expense[] {
  const search = query.trim().toLowerCase();
  return expenses.filter(e => (!day||e.date===day) && (!category || e.category === category) && (!search || [e.title??'',e.note,e.category,e.date,(e.amountCents/100).toFixed(2)].some(value=>value.toLowerCase().includes(search))))
    .sort((a,b) => {
      const recent = b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id);
      return sort === 'highest' ? b.amountCents-a.amountCents || recent : sort === 'oldest' ? -recent : recent;
    });
}
export function groupTransactions(expenses: readonly Expense[], sort: TransactionSort) {
  if (sort === 'highest') return expenses.length ? [{title:'Highest amount',data:[...expenses]}] : [];
  const groups = new Map<string, Expense[]>();
  for (const expense of expenses) {
    const group = groups.get(expense.date);
    if (group) group.push(expense); else groups.set(expense.date,[expense]);
  }
  return Array.from(groups, ([title,data])=>({title,data}));
}
