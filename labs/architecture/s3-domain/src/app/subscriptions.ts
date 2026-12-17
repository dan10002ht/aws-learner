import { Money } from "../domain/money.ts";
import { Subscription } from "../domain/subscription.ts";
import { saveAndPublish, type Publish } from "./events.ts";
import type { Catalog, SubscriptionRepository } from "./ports.ts";

export type CreateSubscription = {
  email: string;
  planId: string;
  quantity: number;
  discountPercent?: number;
  cardToken: string;
  startDate: string;
};

export function subscriptions(store: SubscriptionRepository & Catalog, newId: () => string, publish: Publish) {
  async function createSubscription(body: CreateSubscription) {
    const plan = store.plan(body.planId);
    if (!plan) return { error: "plan not found" };
    if (!body.email || !body.email.includes("@")) return { error: "bad email" };
    const discount = body.discountPercent ?? 0;
    new Money(plan.price_cents).total(body.quantity, discount);
    const sub = Subscription.create({
      id: newId(), customer_email: body.email, plan_id: plan.id, quantity: body.quantity,
      discount_percent: discount, card_token: body.cardToken,
    }, body.startDate, plan.interval_days);
    await saveAndPublish(store, publish, sub, { type: "SubscriptionCreated" });
    return { id: sub.id };
  }

  function getSubscription(id: string) {
    const s = store.get(id)?.snapshot();
    if (!s) return { error: "not found" };
    const plan = store.plan(s.plan_id)!;
    const total = new Money(plan.price_cents).total(s.quantity, s.discount_percent).display();
    const cycles = s.cycles.map(({ amount_cents, ...cycle }) => ({
      subscription_id: id, ...cycle, amount: amount_cents === null ? null : amount_cents / 100,
    }));
    return { id, plan: plan.name, status: s.status, total, cycles };
  }

  async function change(id: string, action: "pause" | "resume" | "cancel" | number) {
    const sub = store.get(id);
    if (!sub) return { error: "not found" };
    const event = typeof action === "number" ? sub.skip(action) : sub.change(action);
    if (event) await saveAndPublish(store, publish, sub, event);
    return { ok: true };
  }

  return { createSubscription, getSubscription, change };
}
