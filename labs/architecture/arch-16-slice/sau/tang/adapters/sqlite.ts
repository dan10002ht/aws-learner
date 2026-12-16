import type { DatabaseSync } from "node:sqlite";
import type { Store, Cycle } from "../app/ports.ts";

export function store(db: DatabaseSync): Store {
  return {
    active(id) {
      return db.prepare("SELECT status FROM subscriptions WHERE id = ?").get(id)?.status === "active";
    },
    orderedCycles(id) {
      return db.prepare("SELECT number, status FROM cycles WHERE subscription_id = ? ORDER BY number").all(id) as Cycle[];
    },
    skip(id, number, reason) {
      db.prepare("UPDATE cycles SET status = 'skipped', reason = ? WHERE subscription_id = ? AND number = ?")
        .run(reason, id, number);
    },
  };
}
