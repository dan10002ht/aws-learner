import type { Cycle } from "./after.ts";

export function sample(): Cycle[] {
  return ["card_ok", "card_declined", "card_ok"].map((card_token, i) => ({
    number: 1, card_token, cents: 1200, customer_email: (i + 1) + "@example.org",
    failed_count: 0, status: "active"
  }));
}
