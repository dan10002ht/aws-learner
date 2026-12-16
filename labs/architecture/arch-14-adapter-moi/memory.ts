import type { Billing } from "../s2-hexagonal/src/app/ports.ts";
import { ACTIVE } from "../s2-hexagonal/src/app/status.ts";
import { schedule, sub } from "./fixture.ts";

export function memoryBilling() {
  const current = { ...sub };
  const pending = new Map(schedule.map(({ number, due }) => [number, due]));
  const deliveries: { number: number; amount: number }[] = [];
  const store: Billing = {
    dueCycles(today) {
      return [...pending]
        .filter(([, due]) => due <= today)
        .sort(([a], [b]) => a - b)
        .map(([number]) => ({ ...current, number, price: 18.9 }));
    },
    failureCount(id) {
      if (id !== current.id) throw new Error("Gói ngoài dữ liệu demo");
      return current.failed_count;
    },
    recordFailure(_cycle, status, failures) {
      current.status = status;
      current.failed_count = failures;
    },
    recordPayment(cycle, amount) {
      pending.delete(cycle.number);
      current.status = ACTIVE;
      current.failed_count = 0;
      deliveries.push({ number: cycle.number, amount });
    },
  };
  return { store, deliveries };
}
