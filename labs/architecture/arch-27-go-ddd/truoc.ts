import type { DatabaseSync } from "node:sqlite";
import type { Billing } from "../s3-domain/src/app/ports.ts";
import { Money } from "../s3-domain/src/domain/money.ts";

export function listThroughRoot(db: DatabaseSync, store: Billing) {
  const ids = db.prepare("SELECT id FROM subscriptions ORDER BY rowid").all();
  return ids.map(({ id }) => {
    const s = store.get(String(id))!.snapshot();
    const plan = store.plan(s.plan_id)!;
    return {
      id: s.id, email: s.customer_email, status: s.status,
      nextDue: s.cycles.find(c => c.status === "scheduled")?.due_date ?? null,
      total: new Money(plan.price_cents).total(s.quantity, s.discount_percent).cents / 100,
    };
  });
}
