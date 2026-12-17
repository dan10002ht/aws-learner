import type { Subscription } from "./giao.ts";
import type { Paid } from "../paid.ts";

export function label(s: Subscription, paid: Paid) {
  if (paid.id !== s.id) return null;
  return `${s.address} / ${s.bags} túi / kỳ ${paid.cycle}`;
}
