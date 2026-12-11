import { CATEGORIES, type Category, type Expense } from '../database/schema';

export type Month = { year: number; month: number };
export function currentMonth(): Month {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
}
export function shiftMonth(period: Month, delta: number): Month {
  const index = Math.max(1900 * 12, Math.min(9999 * 12 + 11, period.year * 12 + period.month - 1 + delta));
  return { year: Math.floor(index / 12), month: index % 12 + 1 };
}
export function monthRange(period: Month) {
  const prefix = `${period.year}-${String(period.month).padStart(2, '0')}`;
  const days = new Date(period.year, period.month, 0).getDate();
  return { start: prefix + '-01', end: prefix + '-' + days, days };
}
export function monthLabel(period: Month) {
  return new Date(period.year, period.month - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}
export function formatAED(cents: number): string {
  return 'AED ' + (cents / 100).toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
export function summarizeSpending(expenses: readonly Expense[], days: number) {
  const daily = Array<number>(days).fill(0);
  const totals = Object.fromEntries(CATEGORIES.map(category => [category, 0])) as Record<Category, number>;
  let total = 0;
  for (const expense of expenses) {
    total += expense.amountCents;
    totals[expense.category] += expense.amountCents;
    const day = Number(expense.date.slice(-2)) - 1;
    if (day >= 0 && day < days) daily[day] = (daily[day] ?? 0) + expense.amountCents;
  }
  return {
    total, daily, count: expenses.length,
    categories: CATEGORIES.map(category => ({
      category, cents: totals[category], share: total ? totals[category] / total : 0,
    })).sort((a, b) => b.cents - a.cents),
  };
}
