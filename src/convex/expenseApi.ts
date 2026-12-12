import { makeFunctionReference, type PaginationOptions, type PaginationResult } from 'convex/server';
import type { ApplyExpenseResult, CloudExpenseRecord, ExpenseChange } from '../../shared/cloudExpense';

// Explicit typed references keep client compilation independent of backend codegen.
export const expenseApi={
  listByDate:makeFunctionReference<'query',{start:string;end:string;paginationOpts:PaginationOptions},PaginationResult<CloudExpenseRecord>>('expenseSync:listByDate'),
  snapshot:makeFunctionReference<'query',{paginationOpts:PaginationOptions},PaginationResult<CloudExpenseRecord>>('expenseSync:snapshot'),
  get:makeFunctionReference<'query',{id:string},CloudExpenseRecord|null>('expenseSync:get'),
  apply:makeFunctionReference<'mutation',{operation:ExpenseChange},ApplyExpenseResult>('expenseSync:apply'),
};
