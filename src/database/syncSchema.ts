// Only created inside the separate demo cache, never in budgetit.db.
export const CREATE_SYNC_SQL=`
  CREATE TABLE IF NOT EXISTS cloud_bootstrap (id INTEGER PRIMARY KEY CHECK (id=1));
  CREATE TABLE IF NOT EXISTS cloud_versions (
    id TEXT PRIMARY KEY NOT NULL, version INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS cloud_outbox (
    seq INTEGER PRIMARY KEY AUTOINCREMENT,
    operation_id TEXT UNIQUE NOT NULL,
    expense_id TEXT NOT NULL,
    expected_version INTEGER NOT NULL,
    payload TEXT NOT NULL,
    conflicted INTEGER NOT NULL DEFAULT 0
  );
  CREATE INDEX IF NOT EXISTS cloud_outbox_expense ON cloud_outbox(expense_id,seq);
`;
