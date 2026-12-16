import type { A } from "../gates.ts";

export async function resumeDebt(gate: A, token: string, cents: number) {
  const reply = await gate.debit({ token, cents });
  return reply.ok ? "settled" : "outstanding";
}
