import { randomUUID } from "node:crypto";
import { db, type Subscription, type Plan, type Cycle } from "../db.ts";
import { sendMail } from "../mailer.ts";
import { customerTotalFixed } from "../pricing.ts";
import { ACTIVE, CANCELLED, PAUSED, SCHEDULED, SKIPPED } from "../status.ts";

const INITIAL_CYCLES = 6;
const MS_PER_DAY = 86_400_000;
const ISO_DATE_LENGTH = 10;
const MAX_CONSECUTIVE_SKIPS = 2;

export type CreateBody = {
  email: string;
  planId: string;
  quantity: number;
  discountPercent?: number;
  cardToken: string;
  startDate: string;
};

export type Reply = { status: number; body: unknown };

export async function createSubscription(body: CreateBody): Promise<Reply> {
  const plan = db.prepare("SELECT * FROM plans WHERE id = ?").get(body.planId) as Plan | undefined;
  if (!plan) return { status: 400, body: { error: "plan not found" } };
  if (!body.email || !body.email.includes("@")) return { status: 400, body: { error: "bad email" } };
  if (!body.quantity || body.quantity < 1) return { status: 400, body: { error: "bad quantity" } };
  const id = randomUUID();
  db.prepare("INSERT INTO subscriptions VALUES (?, ?, ?, ?, ?, ?, ?, 0)").run(
    id, body.email, body.planId, body.quantity, body.discountPercent ?? 0, ACTIVE, body.cardToken,
  );
  scheduleCycles(id, body.startDate, plan.interval_days);
  await sendMail(body.email, "Đã đặt định kỳ");
  return { status: 201, body: { id } };
}

function scheduleCycles(id: string, startDate: string, intervalDays: number) {
  const start = new Date(startDate).getTime();
  for (let i = 0; i < INITIAL_CYCLES; i++) {
    const due = new Date(start + i * intervalDays * MS_PER_DAY).toISOString().slice(0, ISO_DATE_LENGTH);
    db.prepare("INSERT INTO cycles VALUES (?, ?, ?, ?, NULL)").run(id, i + 1, due, SCHEDULED);
  }
}

export async function getSubscription(id: string): Promise<Reply> {
  const sub = db.prepare(
    "SELECT s.*, p.name AS plan_name, p.price FROM subscriptions s JOIN plans p ON p.id = s.plan_id WHERE s.id = ?",
  ).get(id) as (Subscription & { plan_name: string; price: number }) | undefined;
  if (!sub) return { status: 404, body: { error: "not found" } };
  const cycles = orderedCycles(id);
  const total = customerTotalFixed(sub.price, sub);
  return { status: 200, body: { id, plan: sub.plan_name, status: sub.status, total, cycles } };
}

function findSubscription(id: string) {
  return db.prepare("SELECT * FROM subscriptions WHERE id = ?").get(id) as Subscription | undefined;
}

function orderedCycles(id: string) {
  return db.prepare("SELECT * FROM cycles WHERE subscription_id = ? ORDER BY number").all(id) as Cycle[];
}

function exceedsSkipLimit(cycles: readonly Cycle[], number: number) {
  const skipped = new Set(cycles.filter((cycle) => cycle.status === SKIPPED).map((cycle) => cycle.number));
  let consecutive = 1;
  for (let n = number - 1; skipped.has(n); n--) consecutive++;
  for (let n = number + 1; skipped.has(n); n++) consecutive++;
  return consecutive > MAX_CONSECUTIVE_SKIPS;
}

export async function skipCycle(id: string, number: number): Promise<Reply> {
  const sub = findSubscription(id);
  if (!sub) return { status: 404, body: { error: "not found" } };
  if (sub.status !== ACTIVE) return { status: 409, body: { error: "subscription is not active" } };
  const cycles = orderedCycles(id);
  const cycle = cycles.find((c) => c.number === number);
  if (!cycle) return { status: 404, body: { error: "cycle not found" } };
  if (cycle.status !== SCHEDULED) return { status: 409, body: { error: "cycle is " + cycle.status } };
  if (exceedsSkipLimit(cycles, number)) return { status: 409, body: { error: "too many skips in a row" } };
  db.prepare("UPDATE cycles SET status = ? WHERE subscription_id = ? AND number = ?").run(SKIPPED, id, number);
  await sendMail(sub.customer_email, "Đã bỏ qua kỳ " + number);
  return { status: 200, body: { ok: true } };
}

export async function pauseSubscription(id: string): Promise<Reply> {
  const sub = findSubscription(id);
  if (!sub) return { status: 404, body: { error: "not found" } };
  if (sub.status === CANCELLED) return { status: 409, body: { error: "cancelled" } };
  db.prepare("UPDATE subscriptions SET status = ? WHERE id = ?").run(PAUSED, id);
  await sendMail(sub.customer_email, "Đã tạm dừng");
  return { status: 200, body: { ok: true } };
}

export async function cancelSubscription(id: string): Promise<Reply> {
  const sub = findSubscription(id);
  if (!sub) return { status: 404, body: { error: "not found" } };
  db.prepare("UPDATE subscriptions SET status = ? WHERE id = ?").run(CANCELLED, id);
  db.prepare("UPDATE cycles SET status = ? WHERE subscription_id = ? AND status = ?").run(CANCELLED, id, SCHEDULED);
  await sendMail(sub.customer_email, "Đã huỷ");
  return { status: 200, body: { ok: true } };
}
