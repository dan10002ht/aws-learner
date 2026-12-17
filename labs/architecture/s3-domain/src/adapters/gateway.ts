export const charges: { token: string; cents: number }[] = [];
const paid = new Set<string>();

export async function chargeCard(token: string, cents: number, key: string) {
  if (paid.has(key)) return { ok: true };
  if (token === "card_declined") return { ok: false };
  charges.push({ token, cents });
  paid.add(key);
  if (token === "lost_response") throw new Error("network offline");
  return { ok: true };
}
