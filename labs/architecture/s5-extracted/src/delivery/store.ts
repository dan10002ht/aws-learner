import type { DatabaseSync } from "node:sqlite";

export function delivery(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS deliveries (
      id INTEGER PRIMARY KEY, subscription_id TEXT NOT NULL, cycle_number INTEGER NOT NULL, status TEXT NOT NULL, UNIQUE(subscription_id, cycle_number)
    );
  `);
  return function deliver(id: string, number: number, status = "preparing") {
    db.prepare("INSERT INTO deliveries (subscription_id, cycle_number, status) VALUES (?, ?, ?) ON CONFLICT(subscription_id, cycle_number) DO NOTHING")
      .run(id, number, status);
  };
}
