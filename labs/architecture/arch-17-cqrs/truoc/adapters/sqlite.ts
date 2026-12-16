import { DatabaseSync } from "node:sqlite";
import type { Administration, Billing, DueCycle, Subscriptions } from "../app/ports.ts";
import type { Cycle, Plan, Subscription } from "../app/types.ts";
import { ACTIVE, CANCELLED, FAILED, PAID, PREPARING, SCHEDULED, SKIPPED } from "../app/status.ts";

export function openStore(filename: string) {
  const db = new DatabaseSync(filename);
  db.exec(`
    CREATE TABLE IF NOT EXISTS plans (
      id TEXT PRIMARY KEY, name TEXT, price REAL, interval_days INTEGER
    );
    CREATE TABLE IF NOT EXISTS subscriptions (
      id TEXT PRIMARY KEY, customer_email TEXT, plan_id TEXT, quantity INTEGER,
      discount_percent REAL, status TEXT, card_token TEXT, failed_count INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS cycles (
      subscription_id TEXT, number INTEGER, due_date TEXT, status TEXT, amount REAL,
      PRIMARY KEY (subscription_id, number)
    );
    CREATE TABLE IF NOT EXISTS deliveries (
      id INTEGER PRIMARY KEY, subscription_id TEXT, cycle_number INTEGER, status TEXT
    );
    INSERT OR IGNORE INTO plans VALUES ('weekly', 'Mỗi tuần', 18.9, 7), ('monthly', 'Mỗi tháng', 64.5, 30);
  `);

  const store: Subscriptions & Administration & Billing = {
    plan(id) {
      return db.prepare("SELECT * FROM plans WHERE id = ?").get(id) as Plan | undefined;
    },
    find(id) {
      return db.prepare("SELECT * FROM subscriptions WHERE id = ?").get(id) as Subscription | undefined;
    },
    add(sub) {
      db.prepare("INSERT INTO subscriptions VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(
        sub.id, sub.customer_email, sub.plan_id, sub.quantity, sub.discount_percent, sub.status, sub.card_token, sub.failed_count,
      );
    },
    schedule(id, number, due) {
      db.prepare("INSERT INTO cycles VALUES (?, ?, ?, ?, NULL)").run(id, number, due, SCHEDULED);
    },
    details(id) {
      return db.prepare(
        "SELECT s.*, p.name AS plan_name, p.price FROM subscriptions s JOIN plans p ON p.id = s.plan_id WHERE s.id = ?",
      ).get(id) as (Subscription & { plan_name: string; price: number }) | undefined;
    },
    orderedCycles(id) {
      return db.prepare("SELECT * FROM cycles WHERE subscription_id = ? ORDER BY number").all(id) as Cycle[];
    },
    skip(id, number) {
      db.prepare("UPDATE cycles SET status = ? WHERE subscription_id = ? AND number = ?").run(SKIPPED, id, number);
    },
    setStatus(id, status) {
      db.prepare("UPDATE subscriptions SET status = ? WHERE id = ?").run(status, id);
    },
    cancelScheduled(id) {
      db.prepare("UPDATE cycles SET status = ? WHERE subscription_id = ? AND status = ?").run(CANCELLED, id, SCHEDULED);
    },
    all() {
      return db.prepare("SELECT * FROM subscriptions ORDER BY rowid").all() as Subscription[];
    },
    nextDue(id) {
      const next = db.prepare(
        "SELECT due_date FROM cycles WHERE subscription_id = ? AND status = ? ORDER BY number LIMIT 1",
      ).get(id, SCHEDULED) as { due_date: string } | undefined;
      return next?.due_date ?? null;
    },
    skipScheduled(id, number) {
      db.prepare("UPDATE cycles SET status = ? WHERE subscription_id = ? AND number = ? AND status = ?")
        .run(SKIPPED, id, number, SCHEDULED);
    },
    dueCycles(today) {
      return db.prepare(`
        SELECT c.number, s.*, p.price
        FROM cycles c JOIN subscriptions s ON s.id = c.subscription_id JOIN plans p ON p.id = s.plan_id
        WHERE c.status IN (?, ?) AND c.due_date <= ? ORDER BY s.id, c.number
      `).all(SCHEDULED, FAILED, today) as DueCycle[];
    },
    recordPayment(cycle, amount) {
      db.prepare("UPDATE cycles SET status = ?, amount = ? WHERE subscription_id = ? AND number = ?")
        .run(PAID, amount, cycle.id, cycle.number);
      db.prepare("UPDATE subscriptions SET status = ?, failed_count = 0 WHERE id = ?").run(ACTIVE, cycle.id);
      db.prepare("INSERT INTO deliveries (subscription_id, cycle_number, status) VALUES (?, ?, ?)")
        .run(cycle.id, cycle.number, PREPARING);
    },
    failureCount(id) {
      const current = db.prepare("SELECT failed_count FROM subscriptions WHERE id = ?")
        .get(id) as Pick<Subscription, "failed_count">;
      return current.failed_count;
    },
    recordFailure(cycle, status, failures) {
      db.prepare("UPDATE cycles SET status = ? WHERE subscription_id = ? AND number = ?")
        .run(FAILED, cycle.id, cycle.number);
      db.prepare("UPDATE subscriptions SET status = ?, failed_count = ? WHERE id = ?")
        .run(status, failures, cycle.id);
    },
  };
  return { db, store };
}
