import { chargeCard } from "../gateway.ts";
import { receipts } from "../data.ts";

export async function bill(
  id: string, number: number, token: string, cents: number,
  email: string, notify: boolean, preview: boolean
) {
  if (preview) return "preview";
  const result = await chargeCard(token, cents);
  if (!result.ok) throw new Error("declined");
  if (notify) receipts.push(id + "/" + number + " " + email);
  return "paid";
}
