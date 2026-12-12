import { mutationGeneric, queryGeneric, type DataModelFromSchemaDefinition, type MutationBuilder, type QueryBuilder, type GenericQueryCtx, type GenericMutationCtx, type DocumentByName } from 'convex/server';
import type schema from './schema';

// Schema-derived types without a deployment-dependent code-generation step.
export type DataModel=DataModelFromSchemaDefinition<typeof schema>;
export const query:QueryBuilder<DataModel,'public'>=queryGeneric;
export const mutation:MutationBuilder<DataModel,'public'>=mutationGeneric;
export type QueryCtx=GenericQueryCtx<DataModel>;
export type MutationCtx=GenericMutationCtx<DataModel>;
export type ExpenseDoc=DocumentByName<DataModel,'expenseRecords'>;
