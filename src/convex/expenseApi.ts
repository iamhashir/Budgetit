import { makeFunctionReference, type ApiFromModules, type FunctionArgs, type FunctionReturnType } from 'convex/server';
import type * as expenseSync from '../../convex/expenseSync';

// Derive argument and result types from the actual backend functions.
// Type-only imports keep the backend implementation out of the mobile bundle.
type SyncApi=ApiFromModules<{expenseSync:typeof expenseSync}>['expenseSync'];
export const expenseApi={
  listByDate:makeFunctionReference<'query',FunctionArgs<SyncApi['listByDate']>,FunctionReturnType<SyncApi['listByDate']>>('expenseSync:listByDate'),
  snapshot:makeFunctionReference<'query',FunctionArgs<SyncApi['snapshot']>,FunctionReturnType<SyncApi['snapshot']>>('expenseSync:snapshot'),
  get:makeFunctionReference<'query',FunctionArgs<SyncApi['get']>,FunctionReturnType<SyncApi['get']>>('expenseSync:get'),
  apply:makeFunctionReference<'mutation',FunctionArgs<SyncApi['apply']>,FunctionReturnType<SyncApi['apply']>>('expenseSync:apply'),
};
