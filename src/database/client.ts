import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import { migrateDatabase } from './migrations';

let database: Promise<SQLiteDatabase> | undefined;

async function initialize(): Promise<SQLiteDatabase> {
  const db = await openDatabaseAsync('budgetit.db');
  try {
    await migrateDatabase(db);
    return db;
  } catch (error) {
    await db.closeAsync();
    throw error;
  }
}

export function getDatabase(): Promise<SQLiteDatabase> {
  if (!database) {
    database = initialize().catch((error) => {
      database = undefined;
      throw error;
    });
  }
  return database;
}
