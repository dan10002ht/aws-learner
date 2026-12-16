import type { Billing, CollectPayment, Notify } from "./ports.ts";
import { chargeWithFlooredCents } from "./pricing.ts";
import { ACTIVE, CANCELLED, PAST_DUE } from "./status.ts";

const FAILURE_LIMIT = 3;

export function billing(store: Billing, collect: CollectPayment, notify: Notify) {
  return async function chargeDueCycles(today: string) {
    for (const cycle of store.dueCycles(today)) {
      if (cycle.status !== ACTIVE && cycle.status !== PAST_DUE) continue;
      const { amount, cents } = chargeWithFlooredCents(cycle.price, cycle);
      const result = await collect(cycle.card_token, cents);
      if (result.ok) {
        store.recordPayment(cycle, amount);
        await notify(cycle.customer_email, "Đã thu tiền kỳ " + cycle.number);
      } else {
        const failures = store.failureCount(cycle.id) + 1;
        const status = failures >= FAILURE_LIMIT ? CANCELLED : PAST_DUE;
        store.recordFailure(cycle, status, failures);
        await notify(cycle.customer_email, status === CANCELLED
          ? "Đã huỷ vì không thu được tiền"
          : "Thu tiền không thành công");
      }
    }
  };
}
