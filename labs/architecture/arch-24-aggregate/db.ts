import { DatabaseSync } from "node:sqlite";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Một file database tạm và hai kết nối, đóng vai hai request chạy xen kẽ.
export function openTwo(): [DatabaseSync, DatabaseSync] {
  const file = join(mkdtempSync(join(tmpdir(), "arch24-")), "app.db");
  const a = new DatabaseSync(file);
  a.exec(`
    CREATE TABLE subscriptions (id TEXT PRIMARY KEY, status TEXT, version INTEGER);
    CREATE TABLE cycles (subscription_id TEXT, number INTEGER, status TEXT, PRIMARY KEY (subscription_id, number));
    INSERT INTO subscriptions VALUES ('s1', 'active', 1);
    INSERT INTO cycles VALUES ('s1',1,'scheduled'),('s1',2,'scheduled'),('s1',3,'scheduled'),('s1',4,'scheduled');
  `);
  return [a, new DatabaseSync(file)];
}

export const show = (db: DatabaseSync) =>
  (db.prepare("SELECT status FROM cycles WHERE subscription_id = 's1' ORDER BY number").all() as { status: string }[])
    .map((c) => c.status).join(" | ");
