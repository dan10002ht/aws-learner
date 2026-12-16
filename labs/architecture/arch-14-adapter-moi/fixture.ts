import type { Subscription } from "../s2-hexagonal/src/app/types.ts";
import { ACTIVE } from "../s2-hexagonal/src/app/status.ts";

export const sub: Subscription = {
  id: "demo", customer_email: "demo@example.org", plan_id: "weekly", quantity: 1,
  discount_percent: 0, status: ACTIVE, card_token: "card_ok", failed_count: 0,
};
export const first = "2030-01-07";
export const second = "2030-01-14";
export const schedule = [
  { number: 2, due: second },
  { number: 1, due: first },
];
