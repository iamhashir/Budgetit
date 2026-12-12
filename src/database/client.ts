import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import { migrateDatabase } from './migrations';
import { digestStringAsync,CryptoDigestAlgorithm } from 'expo-crypto';
import { cloudDemoEnabled,convexUrl } from '../convex/config';
import { CREATE_SYNC_SQL } from './syncSchema';

let database: Promise<SQLiteDatabase> | undefined;

async function initialize(): Promise<SQLiteDatabase> {
  // Changing the deployment cannot mix test workspaces or expose existing local data.
  const name=cloudDemoEnabled?`budgetit-demo-${await digestStringAsync(CryptoDigestAlgorithm.SHA256,convexUrl)}.db`:'budgetit.db';
  const db = await openDatabaseAsync(name);
  try {
    await migrateDatabase(db);
    if(cloudDemoEnabled)await db.execAsync(CREATE_SYNC_SQL);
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
