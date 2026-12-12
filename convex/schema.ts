import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';
import { legacyCategoryValidator, expenseInputValidator } from './validators';

export default defineSchema({
  // Preserve the legacy table without exposing or migrating existing records.
  expenses: defineTable({
    userId: v.string(),
    amountCents: v.number(),
    category: legacyCategoryValidator,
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
  categoryPreferences: defineTable({owner:v.string(),name:v.string(),enabled:v.boolean(),version:v.number()}).index('by_owner_name',['owner','name']),
  // Keep the optional legacy category for previous development snapshots; new merchants are global.
  expenseNames: defineTable({owner:v.string(),category:v.optional(v.string()),key:v.string(),name:v.string()}).index('by_owner_category_key',['owner','category','key']).index('by_owner_key',['owner','key']),
  expenseSyncState: defineTable({owner:v.string(),revision:v.number()}).index('by_owner',['owner']),
});
