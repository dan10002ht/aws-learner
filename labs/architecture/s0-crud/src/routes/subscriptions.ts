import { randomUUID } from "node:crypto";
import { db } from "../db.ts";
import { sendMail } from "../mailer.ts";

type Reply = { status: number; body: unknown };

export async function createSubscription(body: any): Promise<Reply> {
  const plan = db.prepare("SELECT * FROM plans WHERE id = ?").get(body.planId) as any;
  if (!plan) return { status: 400, body: { error: "plan not found" } };
  if (!body.email || !body.email.includes("@")) return { status: 400, body: { error: "bad email" } };
  if (!body.quantity || body.quantity < 1) return { status: 400, body: { error: "bad quantity" } };
  const id = randomUUID();
  db.prepare("INSERT INTO subscriptions VALUES (?, ?, ?, ?, ?, 'active', ?, 0)").run(
    id, body.email, body.planId, body.quantity, body.discountPercent ?? 0, body.cardToken,
  );
  const start = new Date(body.startDate);
  for (let i = 0; i < 6; i++) {
    const due = new Date(start.getTime() + i * plan.interval_days * 86400000).toISOString().slice(0, 10);
    db.prepare("INSERT INTO cycles VALUES (?, ?, ?, 'scheduled', NULL)").run(id, i + 1, due);
  }
  await sendMail(body.email, "Đã đặt định kỳ");
  return { status: 201, body: { id } };
}

export async function getSubscription(id: string): Promise<Reply> {
  const sub = db.prepare(
    "SELECT s.*, p.name AS plan_name, p.price FROM subscriptions s JOIN plans p ON p.id = s.plan_id WHERE s.id = ?",
  ).get(id) as any;
  if (!sub) return { status: 404, body: { error: "not found" } };
  const cycles = db.prepare("SELECT * FROM cycles WHERE subscription_id = ? ORDER BY number").all(id);
  const total = (sub.price * sub.quantity * (1 - sub.discount_percent / 100)).toFixed(2);
  return { status: 200, body: { id, plan: sub.plan_name, status: sub.status, total, cycles } };
}

export async function skipCycle(id: string, number: number): Promise<Reply> {
  const sub = db.prepare("SELECT * FROM subscriptions WHERE id = ?").get(id) as any;
  if (!sub) return { status: 404, body: { error: "not found" } };
  if (sub.status !== "active") return { status: 409, body: { error: "subscription is not active" } };
  const cycles = db.prepare("SELECT * FROM cycles WHERE subscription_id = ? ORDER BY number").all(id) as any[];
  const cycle = cycles.find((c) => c.number === number);
  if (!cycle) return { status: 404, body: { error: "cycle not found" } };
  if (cycle.status !== "scheduled") return { status: 409, body: { error: "cycle is " + cycle.status } };
  // khách không được bỏ quá 2 kỳ liền nhau
  let run = 1;
  for (let n = number - 1; cycles.find((c) => c.number === n)?.status === "skipped"; n--) run++;
  for (let n = number + 1; cycles.find((c) => c.number === n)?.status === "skipped"; n++) run++;
  if (run > 2) return { status: 409, body: { error: "too many skips in a row" } };
  db.prepare("UPDATE cycles SET status = 'skipped' WHERE subscription_id = ? AND number = ?").run(id, number);
  await sendMail(sub.customer_email, "Đã bỏ qua kỳ " + number);
  return { status: 200, body: { ok: true } };
}

export async function pauseSubscription(id: string): Promise<Reply> {
  const sub = db.prepare("SELECT * FROM subscriptions WHERE id = ?").get(id) as any;
  if (!sub) return { status: 404, body: { error: "not found" } };
  if (sub.status === "cancelled") return { status: 409, body: { error: "cancelled" } };
  db.prepare("UPDATE subscriptions SET status = 'paused' WHERE id = ?").run(id);
  await sendMail(sub.customer_email, "Đã tạm dừng");
  return { status: 200, body: { ok: true } };
}

export async function cancelSubscription(id: string): Promise<Reply> {
  const sub = db.prepare("SELECT * FROM subscriptions WHERE id = ?").get(id) as any;
  if (!sub) return { status: 404, body: { error: "not found" } };
  db.prepare("UPDATE subscriptions SET status = 'cancelled' WHERE id = ?").run(id);
  db.prepare("UPDATE cycles SET status = 'cancelled' WHERE subscription_id = ? AND status = 'scheduled'").run(id);
  await sendMail(sub.customer_email, "Đã huỷ");
  return { status: 200, body: { ok: true } };
}
