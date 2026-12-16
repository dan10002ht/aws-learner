import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";

export function open(folder: string, skipped: number[] = []) {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL(folder + "/schema.sql", import.meta.url), "utf8"));
  db.exec("INSERT INTO subscriptions VALUES ('s1', 'active')");
  const add = db.prepare("INSERT INTO cycles (subscription_id, number, status) VALUES ('s1', ?, ?)");
  for (let n = 1; n <= 6; n++) add.run(n, skipped.includes(n) ? "skipped" : "scheduled");
  return db;
}
