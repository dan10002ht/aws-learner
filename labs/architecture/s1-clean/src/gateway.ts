// Cổng thanh toán giả: thẻ "card_declined" luôn bị từ chối.
export const charges: { token: string; cents: number }[] = [];

export async function chargeCard(token: string, cents: number): Promise<{ ok: boolean; error?: string }> {
  if (token === "card_declined") return { ok: false, error: "declined" };
  charges.push({ token, cents });
  return { ok: true };
}
