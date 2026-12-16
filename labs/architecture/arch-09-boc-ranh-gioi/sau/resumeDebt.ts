import type { Charge } from "./charge.ts";

export async function resumeDebt(charge: Charge, token: string, cents: number) {
  const result = await charge(token, cents);
  return result === "paid" ? "settled" : "outstanding";
}
