import { v } from 'convex/values';
import { mutationGeneric as mutation, queryGeneric as query } from 'convex/server';

// Intentionally fail closed until cloud synchronization is implemented.
// Do not expose the existing expense table to anonymous clients.
export const list = query({
  args: {},
  handler: async () => { throw new Error('Cloud expense storage is disabled'); },
});

export const add = mutation({
  args: { amountCents: v.number(), category: v.string(), date: v.string(), note: v.string() },
  handler: async () => { throw new Error('Cloud expense storage is disabled'); },
});
