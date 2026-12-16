export const receipts: string[] = [];

export function load(id: string, number: number) {
  if (!["s1", "s2", "s3"].includes(id) || number !== 1) throw new Error("missing cycle");
  return {
    id, number, price: 18.90, quantity: 1, discount_percent: 0,
    card_token: id === "s3" ? "card_declined" : "good",
    customer_email: id + "@example.org"
  };
}
