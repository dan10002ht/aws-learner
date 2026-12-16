import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export function transaction(db: DatabaseSync) {
  return (work: () => void) => {
    db.exec("BEGIN");
    try {
      work();
      db.exec("COMMIT");
    } catch (error) {
      if (db.isTransaction) db.exec("ROLLBACK");
      throw error;
    }
  };
}

export function example(run: (a: DatabaseSync, b: DatabaseSync) => void) {
  const dir = mkdtempSync(join(tmpdir(), "arch15-"));
  const file = join(dir, "coffee.db");
  const a = new DatabaseSync(file);
  const b = new DatabaseSync(file);
  try {
    a.exec(`
      CREATE TABLE subscriptions (id TEXT PRIMARY KEY, quantity INTEGER, card_token TEXT, version INTEGER);
      CREATE TABLE cycles (subscription_id TEXT, number INTEGER, due_date TEXT, status TEXT,
        PRIMARY KEY (subscription_id, number));
    `);
    run(a, b);
  } finally {
    a.close();
    b.close();
    rmSync(dir, { recursive: true });
  }
}
