import { makeFunctionReference, type ApiFromModules, type FunctionArgs, type FunctionReturnType } from 'convex/server';
import type * as expenseSync from '../../convex/expenseSync';

type SyncApi=ApiFromModules<{expenseSync:typeof expenseSync}>['expenseSync'];
function reference<K extends keyof SyncApi>(name:K){
  return makeFunctionReference<SyncApi[K]['_type'],FunctionArgs<SyncApi[K]>,FunctionReturnType<SyncApi[K]>>(`expenseSync:${name}`);
}
export const expenseApi={
  listByDate:reference('listByDate'),
  snapshot:reference('snapshot'),
  get:reference('get'),
  apply:reference('apply'),
  revision:reference('revision'),
  categories:reference('categories'),
  setCategory:reference('setCategory'),
  names:reference('names'),
  addName:reference('addName'),
};
