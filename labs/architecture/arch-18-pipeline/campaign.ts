import type { Discount } from "./core.ts";

export const registry = new Map<string, Discount>([
  ["member", (cents) => cents - Math.floor(cents / 10)],
  ["coupon", (cents) => cents - 300],
  ["pickup", (cents) => cents - 100],
  ["refill", (cents) => cents - 50],
  ["points", (cents) => cents - 25],
]);

export const order = ["member", "coupon", "pickup", "refill", "points"];
