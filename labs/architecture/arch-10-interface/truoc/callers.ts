import { bill } from "./billing.ts";
import { load } from "../data.ts";
import { chargeWithFlooredCents } from "../pricing.ts";

export async function job(id: string, number: number) {
  const c = load(id, number);
  const { cents } = chargeWithFlooredCents(c.price, c);
  return bill(c.id, c.number, c.card_token, cents, c.customer_email, true, false);
}

export async function admin(id: string, number: number) {
  const c = load(id, number);
  const { cents } = chargeWithFlooredCents(c.price, c);
  return bill(c.id, c.number, c.card_token, cents, c.customer_email, true, false);
}
