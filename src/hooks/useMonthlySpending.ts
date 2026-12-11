import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { useIsFocused } from '@react-navigation/native';
import type { Expense } from '../database/schema';
import { expenseRepository } from '../repositories/expenseRepository';
import { monthRange, summarizeSpending, type Month } from '../services/spending';

type Snapshot = { key: string; expenses: Expense[]; error: boolean };
const EMPTY: Expense[] = [];
export function useMonthlySpending(period: Month) {
  const focused = useIsFocused();
  const revision = useSyncExternalStore(expenseRepository.subscribe, expenseRepository.getRevision, expenseRepository.getRevision);
  const { start, end, days } = monthRange(period);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [retry, setRetry] = useState(0);
  const key = `${start}:${revision}:${retry}`;

  useEffect(() => {
    if (!focused) return;
    let active = true;
    void expenseRepository.getForDateRange(start, end).then(expenses => {
      if (active) setSnapshot({ key, expenses, error: false });
    }).catch(() => {
      if (active) setSnapshot({ key, expenses: [], error: true });
    });
    return () => { active = false; };
  }, [start, end, key, focused]);

  const matching = snapshot?.key === key ? snapshot : null;
  const expenses = matching?.expenses ?? EMPTY;
  const summary = useMemo(() => summarizeSpending(expenses, days), [expenses, days]);
  return { expenses, summary, loading: !matching, error: matching?.error ?? false, refresh: () => setRetry(n => n + 1) };
}
