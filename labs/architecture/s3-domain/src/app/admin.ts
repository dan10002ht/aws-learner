import { Money } from "../domain/money.ts";
import type { Administration, SubscriptionRepository } from "./ports.ts";

export function administration(store: Administration & SubscriptionRepository) {
  function adminSkipCycles(id: string, numbers: number[]) {
    const sub = store.get(id);
    if (!sub) return { error: "not found" };
    const requested = new Set(numbers);
    const pending = sub.snapshot().cycles.filter(c => requested.has(c.number) && c.status === "scheduled");
    for (const cycle of pending) sub.skip(cycle.number);
    if (pending.length) store.save(sub);
    return { ok: true };
  }

  function listSubscriptions() {
    return store.list().map(row => ({
      id: row.id, email: row.customer_email, status: row.status, nextDue: row.nextDue,
      total: new Money(row.price_cents).total(row.quantity, row.discount_percent).cents / 100,
    }));
  }

  return { adminSkipCycles, listSubscriptions };
}
