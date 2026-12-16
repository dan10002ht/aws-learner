import type { NewId, Notify, Subscriptions } from "./ports.ts";
import type { Cycle } from "./types.ts";
import { customerTotalFixed } from "./pricing.ts";
import { ACTIVE, CANCELLED, PAUSED, SCHEDULED, SKIPPED } from "./status.ts";

const INITIAL_CYCLES = 6;
const MS_PER_DAY = 86_400_000;
const ISO_DATE_LENGTH = 10;
const MAX_CONSECUTIVE_SKIPS = 2;

export type CreateSubscription = {
  email: string;
  planId: string;
  quantity: number;
  discountPercent?: number;
  cardToken: string;
  startDate: string;
};

function exceedsSkipLimit(cycles: readonly Cycle[], number: number) {
  const skipped = new Set(cycles.filter((cycle) => cycle.status === SKIPPED).map((cycle) => cycle.number));
  let consecutive = 1;
  for (let n = number - 1; skipped.has(n); n--) consecutive++;
  for (let n = number + 1; skipped.has(n); n++) consecutive++;
  return consecutive > MAX_CONSECUTIVE_SKIPS;
}

export function subscriptions(store: Subscriptions, newId: NewId, notify: Notify) {
  async function createSubscription(body: CreateSubscription) {
    const plan = store.plan(body.planId);
    if (!plan) return { error: "plan not found" };
    if (!body.email || !body.email.includes("@")) return { error: "bad email" };
    if (!body.quantity || body.quantity < 1) return { error: "bad quantity" };
    const id = newId();
    store.add({
      id, customer_email: body.email, plan_id: body.planId, quantity: body.quantity,
      discount_percent: body.discountPercent ?? 0, status: ACTIVE, card_token: body.cardToken, failed_count: 0,
    });
    scheduleCycles(id, body.startDate, plan.interval_days);
    await notify(body.email, "Đã đặt định kỳ");
    return { id };
  }

  function scheduleCycles(id: string, startDate: string, intervalDays: number) {
    const start = new Date(startDate).getTime();
    for (let i = 0; i < INITIAL_CYCLES; i++) {
      const due = new Date(start + i * intervalDays * MS_PER_DAY).toISOString().slice(0, ISO_DATE_LENGTH);
      store.schedule(id, i + 1, due);
    }
  }

  async function getSubscription(id: string) {
    const sub = store.details(id);
    if (!sub) return { error: "not found" };
    const cycles = store.orderedCycles(id);
    const total = customerTotalFixed(sub.price, sub);
    return { id, plan: sub.plan_name, status: sub.status, total, cycles };
  }

  async function skipCycle(id: string, number: number) {
    const sub = store.find(id);
    if (!sub) return { error: "not found" };
    if (sub.status !== ACTIVE) return { error: "subscription is not active" };
    const cycles = store.orderedCycles(id);
    const cycle = cycles.find((c) => c.number === number);
    if (!cycle) return { error: "cycle not found" };
    if (cycle.status !== SCHEDULED) return { error: "cycle is " + cycle.status };
    if (exceedsSkipLimit(cycles, number)) return { error: "too many skips in a row" };
    store.skip(id, number);
    await notify(sub.customer_email, "Đã bỏ qua kỳ " + number);
    return { ok: true };
  }

  async function pauseSubscription(id: string) {
    const sub = store.find(id);
    if (!sub) return { error: "not found" };
    if (sub.status === CANCELLED) return { error: "cancelled" };
    store.setStatus(id, PAUSED);
    await notify(sub.customer_email, "Đã tạm dừng");
    return { ok: true };
  }

  async function cancelSubscription(id: string) {
    const sub = store.find(id);
    if (!sub) return { error: "not found" };
    store.setStatus(id, CANCELLED);
    store.cancelScheduled(id);
    await notify(sub.customer_email, "Đã huỷ");
    return { ok: true };
  }

  return { createSubscription, getSubscription, skipCycle, pauseSubscription, cancelSubscription };
}
