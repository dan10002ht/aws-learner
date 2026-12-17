export const charges: { token: string; cents: number }[] = [];

export function chargeCard(token: string, cents: number) {
  if (token === "card_declined") return { ok: false };
  charges.push({ token, cents });
  return { ok: true };
}
