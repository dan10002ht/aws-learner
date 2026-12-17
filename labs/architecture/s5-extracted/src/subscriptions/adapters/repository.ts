import type { DatabaseSync } from "node:sqlite";
import { Conflict, type SubscriptionRepository } from "../app/ports.ts";
import { Subscription, type Snapshot } from "../domain/subscription.ts";

export function subscriptionRepository(db: DatabaseSync): SubscriptionRepository {
  function transaction<T>(begin: string, work: () => T) {
    db.exec(begin);
    try {
      const result = work();
      db.exec("COMMIT");
      return result;
    } catch (error) {
      if (db.isTransaction) db.exec("ROLLBACK");
      throw error;
    }
  }

  function get(id: string) {
    return transaction("BEGIN", () => {
      const root = db.prepare("SELECT * FROM subscriptions WHERE id = ?").get(id);
      if (!root) return;
      const cycles = db.prepare(`
        SELECT number, due_date, status, amount_cents FROM cycles WHERE subscription_id = ? ORDER BY number
      `).all(id);
      return new Subscription({ ...root, cycles } as Snapshot);
    });
  }

  function insert(s: Snapshot) {
    db.prepare("INSERT INTO subscriptions VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)").run(
      s.id, s.customer_email, s.plan_id, s.quantity, s.discount_percent, s.status, s.card_token, s.failed_count,
    );
    const put = db.prepare("INSERT INTO cycles VALUES (?, ?, ?, ?, ?)");
    for (const c of s.cycles) put.run(s.id, c.number, c.due_date, c.status, c.amount_cents);
  }

  function update(s: Snapshot) {
    const { changes } = db.prepare(`
      UPDATE subscriptions SET status = ?, failed_count = ?, version = version + 1
      WHERE id = ? AND version = ?
    `).run(s.status, s.failed_count, s.id, s.version);
    if (changes !== 1) throw new Conflict("Subscription đã bị request khác thay đổi");
    const put = db.prepare("UPDATE cycles SET status = ?, amount_cents = ? WHERE subscription_id = ? AND number = ?");
    for (const c of s.cycles) {
      if (put.run(c.status, c.amount_cents, s.id, c.number).changes !== 1) throw new Conflict("Thiếu kỳ");
    }
  }

  function save(sub: Subscription) {
    const s = sub.snapshot();
    transaction("BEGIN IMMEDIATE", () => s.version === 0 ? insert(s) : update(s));
  }

  return { get, save };
}
