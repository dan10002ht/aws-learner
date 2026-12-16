import { cpSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = mkdtempSync(join(tmpdir(), "arch05-"));
for (const name of ["s0-crud", "s1-clean"]) {
  for (const file of ["package.json", "src", "test"]) {
    cpSync(new URL(`../${name}/${file}`, import.meta.url), join(root, name, file), { recursive: true });
  }
}
writeFileSync(join(root, "s1-clean/src/pricing.ts"), `type Order = { quantity: number; discount_percent: number };

function total(price: number, order: Order) {
  return Math.round(price * order.quantity * (1 - order.discount_percent / 100) * 100) / 100;
}

export function customerTotalFixed(price: number, order: Order) {
  return total(price, order).toFixed(2);
}

export const adminTotalRounded = total;

export function chargeWithFlooredCents(price: number, order: Order) {
  const amount = total(price, order);
  return { amount, cents: Math.round(amount * 100) };
}
`);
console.log(root);
