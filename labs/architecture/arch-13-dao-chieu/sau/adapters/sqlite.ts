import type { Failures } from "../app/port.ts";
import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE subscriptions (id TEXT PRIMARY KEY, failed_count INTEGER NOT NULL)");
db.exec("INSERT INTO subscriptions VALUES ('a', 1), ('b', 2)");

export const failures: Failures = (id) => {
  const row = db.prepare("SELECT failed_count FROM subscriptions WHERE id = ?").get(id);
  if (!row) throw new Error("Không tìm thấy gói");
  return Number(row.failed_count);
};
