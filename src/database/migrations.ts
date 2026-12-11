import type { SQLiteDatabase } from 'expo-sqlite';
import { CREATE_EXPENSES_SQL } from './schema';

export async function migrateDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL;');
  const version = (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version;'))?.user_version ?? 0;
  if (version > 2) throw new Error('Database version is newer than this app');
  if (version === 0) {
    await db.execAsync('BEGIN IMMEDIATE;');
    try {
      await db.execAsync(CREATE_EXPENSES_SQL);
      await db.execAsync('PRAGMA user_version = 1;');
      await db.execAsync('COMMIT;');
    } catch (error) {
      await db.execAsync('ROLLBACK;');
      throw error;
    }
  }
  if (version < 2) {
    await db.execAsync('BEGIN IMMEDIATE;');
    try {
      await db.execAsync(`CREATE TABLE IF NOT EXISTS expense_draft (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        amount TEXT NOT NULL, category TEXT NOT NULL, date TEXT NOT NULL, note TEXT NOT NULL
      );`);
      await db.execAsync('PRAGMA user_version = 2;');
      await db.execAsync('COMMIT;');
    } catch(error) {
      await db.execAsync('ROLLBACK;');
      throw error;
    }
  }
}
