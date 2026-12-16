import { read, save } from "../db.ts";

export function cancel(reason: string) {
  const plan = read();
  if (plan.status === "cancelled") return "already";
  if (!reason.trim()) return "reason";
  if (plan.locked) return "commitment";
  if (plan.charging) return "charging";
  if (plan.shipping) return "shipping";
  plan.status = "cancelled";
  plan.cycles = plan.cycles.map(c => c === "scheduled" ? "cancelled" : c);
  save(plan);
  return "ok";
}
