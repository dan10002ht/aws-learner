import type { Charge } from "./charge.ts";

export async function renew(charge: Charge, token: string, cents: number) {
  const result = await charge(token, cents);
  return result === "paid" ? "paid" : "past_due";
}
