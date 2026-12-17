import type { DatabaseSync } from "node:sqlite";

export function joined(db: DatabaseSync) {
  return db.prepare(`
    SELECT s.id, COUNT(d.id) AS n
    FROM subscriptions s LEFT JOIN deliveries d ON d.subscription_id = s.id
    GROUP BY s.id ORDER BY s.id
  `).all();
}
