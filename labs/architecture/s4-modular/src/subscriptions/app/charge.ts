import { Money } from "../domain/money.ts";
import { saveAndPublish, type Publish } from "./events.ts";
import type { Schedule, CollectPayment } from "./ports.ts";

export function renewals(store: Schedule, collect: CollectPayment, publish: Publish) {
  return async function chargeDueCycles(today: string) {
    const uncertain = new Set<string>();
    for (const { id, number } of store.dueCycles(today)) {
      if (uncertain.has(id)) continue;
      const sub = store.get(id);
      if (!sub?.canCollect(number, today)) continue;
      const s = sub.snapshot();
      const plan = store.plan(s.plan_id)!;
      const total = new Money(plan.price_cents).total(s.quantity, s.discount_percent);
      let result;
      try {
        result = await collect(s.card_token, total.cents, id + ":" + number);
      } catch {
        uncertain.add(id);
        continue;
      }
      const event = sub.record(number, today, result.ok ? total : null);
      await saveAndPublish(store, publish, sub, event);
    }
  };
}
