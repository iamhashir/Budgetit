import { validateDateKey, validateExpense, type ExpenseInput } from './expense';

// Shared transport contract. Stable local UUIDs remain the identity across devices.
export type CloudExpenseRecord = {
  id: string;
  version: number;
  createdAt: string;
  updatedAt: string;
  data: ExpenseInput | null;
};
export type ExpenseChange = {
  operationId: string;
  id: string;
  expectedVersion: number;
  change: { kind: 'put'; data: ExpenseInput; createdAt: string } | { kind: 'delete' };
};
export type ApplyExpenseResult =
  | { status: 'applied'; version: number }
  | { status: 'conflict'; current: CloudExpenseRecord | null };

export function validateDateRange(start:string,end:string):void {
  validateDateKey(start);validateDateKey(end);
  if(start>end)throw new Error('Invalid date range');
}
export function validateUUID(value:string):void {
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(value))throw new Error('Invalid record or operation ID');
}
export function validateExpenseChange(input:ExpenseChange):void {
  validateUUID(input.id);validateUUID(input.operationId);
  if(!Number.isSafeInteger(input.expectedVersion)||input.expectedVersion<0||input.expectedVersion>=Number.MAX_SAFE_INTEGER)throw new Error('Invalid expected version');
  if(input.change.kind==='put'){
    validateExpense(input.change.data);
    const time=new Date(input.change.createdAt);
    if(!Number.isFinite(time.getTime())||time.toISOString()!==input.change.createdAt)throw new Error('Invalid creation timestamp');
  }else if(input.expectedVersion===0)throw new Error('Cannot delete an unversioned record');
}
// Call only after validateExpenseChange at the transport boundary.
export function nextCloudRecord(current:CloudExpenseRecord|null,input:ExpenseChange,now:string):CloudExpenseRecord|null {
  if((current?.version??0)!==input.expectedVersion)return null;
  if(current&&current.id!==input.id)throw new Error('Record identity mismatch');
  return {
    id:input.id,version:input.expectedVersion+1,
    createdAt:current?.createdAt??(input.change.kind==='put'?input.change.createdAt:now),
    updatedAt:now,
    data:input.change.kind==='put'?{...input.change.data,...(input.change.data.title===undefined&&current?.data?.title!==undefined?{title:current.data.title}:{})}:null,
  };
}
// Stable canonical representation used to reject accidental operation-ID reuse.
export function canonicalChange(input:ExpenseChange):string {
  const c=input.change;
  return JSON.stringify([input.id,input.expectedVersion,c.kind,...(c.kind==='put'?[c.data.amountCents,c.data.currency,c.data.category,c.data.date,c.data.note,c.createdAt,...(c.data.title===undefined?[]:[c.data.title])]:[])]);
}
