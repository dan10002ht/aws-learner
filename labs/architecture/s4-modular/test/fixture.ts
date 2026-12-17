import { Subscription } from "../src/subscriptions/domain/subscription.ts";

export const weekly = {
  email: "an@example.com", planId: "weekly", quantity: 1, cardToken: "card_ok", startDate: "2030-01-07",
};

export function make(id = "s1") {
  return Subscription.create({
    id, customer_email: weekly.email, plan_id: weekly.planId, quantity: 1, discount_percent: 0, card_token: id,
  }, weekly.startDate, 7);
}
