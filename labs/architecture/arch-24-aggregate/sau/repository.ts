import type { DatabaseSync } from "node:sqlite";
import { Subscription, type Snapshot } from "./subscription.ts";

export class Conflict extends Error {}

export class SubscriptionRepository {
  readonly #db: DatabaseSync;
  constructor(db: DatabaseSync) {
    this.#db = db;
  }

  get(id: string): Subscription {
    const root = this.#db.prepare("SELECT version FROM subscriptions WHERE id = ?").get(id) as { version: number };
    const cycles = this.#db
      .prepare("SELECT number, status FROM cycles WHERE subscription_id = ? ORDER BY number")
      .all(id) as Snapshot["cycles"];
    return new Subscription({ id, version: root.version, cycles });
  }

  // Ghi cả aggregate trong một transaction; version nằm ở root.
  save(sub: Subscription) {
    const s = sub.snapshot();
    this.#db.exec("BEGIN IMMEDIATE");
    try {
      const { changes } = this.#db
        .prepare("UPDATE subscriptions SET version = version + 1 WHERE id = ? AND version = ?")
        .run(s.id, s.version);
      if (changes === 0) throw new Conflict("Subscription đã bị request khác thay đổi");
      const put = this.#db.prepare("UPDATE cycles SET status = ? WHERE subscription_id = ? AND number = ?");
      for (const c of s.cycles) put.run(c.status, s.id, c.number);
      this.#db.exec("COMMIT");
    } catch (e) {
      this.#db.exec("ROLLBACK");
      throw e;
    }
  }
}
