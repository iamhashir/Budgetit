import type { SQLiteDatabase } from 'expo-sqlite';
import { CREATE_EXPENSES_SQL, UPGRADE_V4_SQL, UPGRADE_V5_SQL, UPGRADE_V6_SQL } from './schema';

export async function migrateDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL;');
  const version = (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version;'))?.user_version ?? 0;
  if (version > 6) throw new Error('Database version is newer than this app');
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
  if (version < 3) {
    // Rebuild the fixed-category CHECK constraint without touching drafts or sync state.
    await db.execAsync('BEGIN IMMEDIATE;');
    try {
      await db.execAsync('ALTER TABLE expenses RENAME TO expenses_v2; DROP INDEX IF EXISTS expenses_created_at;');
      await db.execAsync(CREATE_EXPENSES_SQL);
      await db.execAsync(`INSERT INTO expenses(id,amount_cents,currency,category,expense_date,note,created_at,updated_at)
        SELECT id,amount_cents,currency,category,expense_date,note,created_at,updated_at FROM expenses_v2;
        DROP TABLE expenses_v2; PRAGMA user_version=3;`);
      await db.execAsync('COMMIT;');
    } catch(error) {
      await db.execAsync('ROLLBACK;');
      throw error;
    }
  }
  if(version<4){
    await db.execAsync('BEGIN IMMEDIATE;');
    try{
      await db.execAsync(UPGRADE_V4_SQL);
      await db.execAsync('PRAGMA user_version=4; COMMIT;');
    }catch(error){
      await db.execAsync('ROLLBACK;');throw error;
    }
  }
  if(version<5){
    await db.execAsync('BEGIN IMMEDIATE;');
    try{
      await db.execAsync(UPGRADE_V5_SQL);
      await db.execAsync('PRAGMA user_version=5; COMMIT;');
    }catch(error){await db.execAsync('ROLLBACK;');throw error;}
  }
  if(version<6){
    await db.execAsync('BEGIN IMMEDIATE;');
    try{
      await db.execAsync(UPGRADE_V6_SQL);
      await db.execAsync('PRAGMA user_version=6; COMMIT;');
    }catch(error){await db.execAsync('ROLLBACK;');throw error;}
  }
}
