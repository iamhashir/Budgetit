import { v } from 'convex/values';
export const categoryValidator=v.union(v.literal('Food'),v.literal('Transport'),v.literal('Shopping'),v.literal('Bills'),v.literal('Health'),v.literal('Other'));
export const expenseInputValidator=v.object({
  amountCents:v.number(),currency:v.literal('AED'),category:categoryValidator,date:v.string(),note:v.string(),
});
export const expenseChangeValidator=v.object({
  operationId:v.string(),id:v.string(),expectedVersion:v.number(),
  change:v.union(v.object({kind:v.literal('put'),data:expenseInputValidator,createdAt:v.string()}),v.object({kind:v.literal('delete')})),
});
