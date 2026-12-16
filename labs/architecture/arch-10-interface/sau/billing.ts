import { chargeCard } from "../gateway.ts";
import { load, receipts } from "../data.ts";
import { chargeWithFlooredCents } from "../pricing.ts";

type Key = { id: string; number: number };

export async function collect(key: Key) {
  if (arguments.length !== 1 || !key || typeof key.id !== "string" ||
      !Number.isSafeInteger(key.number) || key.number < 1 ||
      Object.keys(key).some(k => k !== "id" && k !== "number")) {
    throw new TypeError("expected { id, number }");
  }
  const c = load(key.id, key.number);
  const { cents } = chargeWithFlooredCents(c.price, c);
  const result = await chargeCard(c.card_token, cents);
  if (!result.ok) throw new Error("declined");
  receipts.push(c.id + "/" + c.number + " " + c.customer_email);
  return "paid";
}
