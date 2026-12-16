import type { DatabaseSync } from "node:sqlite";
import { adminTotalRounded } from "../truoc/app/pricing.ts";
import { SCHEDULED } from "../truoc/app/status.ts";

export function listQuery(db: DatabaseSync) {
  db.function("admin_total", (price, quantity, discount) =>
    adminTotalRounded(Number(price), { quantity: Number(quantity), discount_percent: Number(discount) }));
  return function list() {
    return db.prepare(`
      SELECT s.id, s.customer_email AS email, s.status,
             admin_total(p.price, s.quantity, s.discount_percent) AS total,
             (SELECT due_date FROM cycles c
              WHERE c.subscription_id = s.id AND c.status = ?
              ORDER BY c.number LIMIT 1) AS nextDue
      FROM subscriptions s JOIN plans p ON p.id = s.plan_id
      ORDER BY s.rowid
    `).all(SCHEDULED).map((row) => ({ ...row }));
  };
}
