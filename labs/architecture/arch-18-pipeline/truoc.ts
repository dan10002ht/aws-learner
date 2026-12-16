import { main } from "./print.ts";

export function original(cents: number, enabled: readonly string[]) {
  if (enabled.includes("member")) cents -= Math.floor(cents / 10);
  if (enabled.includes("coupon")) cents -= 300;
  if (enabled.includes("pickup")) cents -= 100;
  if (enabled.includes("refill")) cents -= 50;
  if (enabled.includes("points")) cents -= 25;
  return cents;
}

if (main(import.meta.url)) {
  console.log("Tổng (cent)", original(2000, ["member", "coupon", "pickup", "refill", "points"]));
}
