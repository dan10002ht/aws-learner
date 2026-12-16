import { read, save, type Plan } from "../db.ts";

class Subscription {
  #plan: Plan;

  constructor(plan: Plan) {
    this.#plan = structuredClone(plan);
  }

  cancel(reason: string) {
    const plan = this.#plan;
    if (plan.status === "cancelled") return "already";
    if (!reason.trim()) return "reason";
    if (plan.locked) return "commitment";
    if (plan.charging) return "charging";
    if (plan.shipping) return "shipping";
    plan.status = "cancelled";
    plan.cycles = plan.cycles.map(c => c === "scheduled" ? "cancelled" : c);
    return "ok";
  }

  snapshot() {
    return structuredClone(this.#plan);
  }
}

export function cancel(reason: string) {
  const subscription = new Subscription(read());
  const result = subscription.cancel(reason);
  if (result === "ok") save(subscription.snapshot());
  return result;
}
