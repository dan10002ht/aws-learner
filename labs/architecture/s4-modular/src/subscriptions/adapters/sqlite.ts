import type { DatabaseSync } from "node:sqlite";
import type { Administration, Schedule, Plan } from "../app/ports.ts";
import { subscriptionRepository } from "./repository.ts";

export function openStore(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS plans (
      id TEXT PRIMARY KEY, name TEXT, price_cents INTEGER, interval_days INTEGER
    );
    CREATE TABLE IF NOT EXISTS subscriptions (
      id TEXT PRIMARY KEY, customer_email TEXT, plan_id TEXT, quantity INTEGER,
      discount_percent REAL, status TEXT, card_token TEXT, failed_count INTEGER DEFAULT 0, version INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS cycles (
      subscription_id TEXT, number INTEGER, due_date TEXT, status TEXT, amount_cents INTEGER,
      PRIMARY KEY (subscription_id, number)
    );
    INSERT OR IGNORE INTO plans VALUES ('weekly', 'Mỗi tuần', 1890, 7), ('monthly', 'Mỗi tháng', 6450, 30);
  `);

  const store: Schedule & Administration = {
    ...subscriptionRepository(db),
    plan(id) {
      return db.prepare("SELECT * FROM plans WHERE id = ?").get(id) as Plan | undefined;
    },
    list() {
      return db.prepare(`
        SELECT s.id, s.customer_email, s.status, s.quantity, s.discount_percent, p.price_cents,
          (SELECT due_date FROM cycles WHERE subscription_id = s.id AND status = 'scheduled'
           ORDER BY number LIMIT 1) AS nextDue
        FROM subscriptions s JOIN plans p ON p.id = s.plan_id ORDER BY s.rowid
      `).all() as ReturnType<Administration["list"]>;
    },
    dueCycles(today) {
      return db.prepare(`
        SELECT subscription_id AS id, number FROM cycles
        WHERE status IN ('scheduled', 'failed') AND due_date <= ? ORDER BY subscription_id, number
      `).all(today) as ReturnType<Schedule["dueCycles"]>;
    },
  };
  return store;
}
