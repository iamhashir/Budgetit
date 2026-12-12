import { usePaginatedQuery } from 'convex/react';
import { expenseApi } from './expenseApi';

// Future authenticated sync provider is the only intended caller. Until then
// no screen mounts these hooks, no expense is uploaded, and SQLite remains active.
export function useCloudExpenses(start:string,end:string,authenticatedAndEnabled:boolean){
  return usePaginatedQuery(expenseApi.listByDate,authenticatedAndEnabled?{start,end}:'skip',{initialNumItems:50});
}
export function useCloudSnapshot(authenticatedAndEnabled:boolean){
  return usePaginatedQuery(expenseApi.snapshot,authenticatedAndEnabled?{}:'skip',{initialNumItems:50});
}
