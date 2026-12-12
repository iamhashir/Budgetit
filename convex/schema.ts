import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';
import { expenseInputValidator } from './validators';

export default defineSchema({
  // Preserve the legacy table without exposing or migrating existing records.
  expenses: defineTable({
    userId: v.string(),
    amountCents: v.number(),
    category: v.union(
      v.literal('Food'),
      v.literal('Transport'),
      v.literal('Shopping'),
      v.literal('Bills'),
      v.literal('Health'),
      v.literal('Other'),
    ),
    date: v.string(),
    note: v.string(),
  }).index('by_user', ['userId']),
  expenseRecords: defineTable({
    owner: v.string(),
    localId: v.string(),
    version: v.number(),
    createdAt: v.string(),
    updatedAt: v.string(),
    // Tombstones have no expense content and are excluded from date-range reads.
    date: v.string(),
    data: v.union(expenseInputValidator, v.null()),
  }).index('by_owner_id', ['owner','localId'])
    .index('by_owner_date', ['owner','date']),
  expenseOperations: defineTable({
    owner: v.string(),
    operationId: v.string(),
    fingerprint: v.string(),
    version: v.number(),
  }).index('by_owner_operation', ['owner','operationId']),
});
