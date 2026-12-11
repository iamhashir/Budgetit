import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { useIsFocused } from '@react-navigation/native';
import type { Expense } from '../database/schema';
import { expenseRepository } from '../repositories/expenseRepository';
import { monthRange, summarizeSpending, type Month } from '../services/spending';

type Snapshot = { start: string; revision: number; expenses: Expense[] };
const EMPTY: Expense[] = [];
const cache = new Map<string, Snapshot>();
const CACHE_LIMIT = 12;
function store(snapshot: Snapshot) {
  cache.delete(snapshot.start);
  cache.set(snapshot.start,snapshot);
  if(cache.size>CACHE_LIMIT){const first=cache.keys().next().value;if(first!==undefined)cache.delete(first);}
}
export function useMonthlySpending(period: Month) {
  const focused = useIsFocused();
  const revision = useSyncExternalStore(expenseRepository.subscribe, expenseRepository.getRevision, expenseRepository.getRevision);
  const { start, end, days } = monthRange(period);
  const [snapshot, setSnapshot] = useState<Snapshot|null>(()=>cache.get(start)??null);
  const [failure,setFailure]=useState<string|null>(null);
  const [retry, setRetry] = useState(0);
  const [completed,setCompleted]=useState('');
  const key = `${start}:${revision}:${retry}`;

  useEffect(() => {
    if (!focused) return;
    let active = true;
    void expenseRepository.getForDateRange(start, end).then(expenses => {
      if (!active) return;
      const next={start,revision,expenses};
      store(next);setSnapshot(next);setFailure(null);setCompleted(key);
    }).catch(() => {
      if (active) {setFailure(key);setCompleted(key);}
    });
    return () => { active = false; };
  }, [start, end, key, focused, revision]);

  const cached=cache.get(start);
  const matching = snapshot?.start===start && (!cached||snapshot.revision>=cached.revision) ? snapshot : cached;
  const error=failure===key;
  const loading=!matching&&!error;
  const refreshing=Boolean(matching && !error && (matching.revision!==revision || completed!==key));
  const expenses=error ? EMPTY : matching?.expenses??EMPTY;
  const summary=useMemo(()=>summarizeSpending(expenses,days),[expenses,days]);
  return {expenses,summary,loading,error,refreshing,refresh:()=>setRetry(n=>n+1)};
}
