import type { Administration } from "./ports.ts";
import { adminTotalRounded } from "./pricing.ts";

export function administration(store: Administration) {
  function adminSkipCycles(id: string, numbers: number[]) {
    if (!store.find(id)) return { error: "not found" };
    for (const number of numbers) store.skipScheduled(id, number);
    return { ok: true };
  }

  function listSubscriptions() {
    return store.all().map((sub) => {
      const plan = store.plan(sub.plan_id)!;
      const nextDue = store.nextDue(sub.id);
      return {
        id: sub.id, email: sub.customer_email, status: sub.status,
        total: adminTotalRounded(plan.price, sub), nextDue,
      };
    });
  }

  return { adminSkipCycles, listSubscriptions };
}
