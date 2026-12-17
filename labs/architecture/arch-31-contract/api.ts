import type { DatabaseSync } from "node:sqlite";

export function delivery(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS deliveries (
      id INTEGER PRIMARY KEY, subscription_id TEXT, cycle_number INTEGER, status TEXT
    );
  `);
  return function deliver(id: string, number: number) {
    db.prepare("INSERT INTO deliveries (subscription_id, cycle_number, status) VALUES (?, ?, 'preparing')")
      .run(id, number);
  };
}
