import type { Subscription } from "./model.ts";
import type { Paid } from "../paid.ts";

export function collect(s: Subscription, cycle: number, received: number): Paid | null {
  if (s.failures >= 3 || received !== s.cents) return null;
  return { id: s.id, cycle };
}
