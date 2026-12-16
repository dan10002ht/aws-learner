import type { A } from "../gates.ts";

export async function renew(gate: A, token: string, cents: number) {
  const reply = await gate.debit({ token, cents });
  return reply.ok ? "paid" : "past_due";
}
