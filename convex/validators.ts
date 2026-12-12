import { v } from 'convex/values';
import { CATEGORIES } from '../shared/expense';
export const legacyCategoryValidator=v.union(...CATEGORIES.map(category=>v.literal(category)));
export const expenseInputValidator=v.object({
  amountCents:v.number(),currency:v.literal('AED'),category:v.string(),date:v.string(),note:v.string(),title:v.optional(v.string()),
});
export const expenseChangeValidator=v.object({
  operationId:v.string(),id:v.string(),expectedVersion:v.number(),
  change:v.union(v.object({kind:v.literal('put'),data:expenseInputValidator,createdAt:v.string()}),v.object({kind:v.literal('delete')})),
});
