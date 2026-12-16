import { db, type Plan, type Subscription } from "../db.ts";
import { adminTotalRounded } from "../pricing.ts";
import { SCHEDULED, SKIPPED } from "../status.ts";
import type { Reply } from "./subscriptions.ts";

export async function adminSkipCycles(id: string, numbers: number[]): Promise<Reply> {
  const sub = db.prepare("SELECT * FROM subscriptions WHERE id = ?").get(id);
  if (!sub) return { status: 404, body: { error: "not found" } };
  for (const number of numbers) {
    db.prepare("UPDATE cycles SET status = ? WHERE subscription_id = ? AND number = ? AND status = ?")
      .run(SKIPPED, id, number, SCHEDULED);
  }
  return { status: 200, body: { ok: true } };
}

export async function listSubscriptions(): Promise<Reply> {
  const subscriptions = db.prepare("SELECT * FROM subscriptions").all() as Subscription[];
  const body = subscriptions.map((sub) => {
    const plan = db.prepare("SELECT * FROM plans WHERE id = ?").get(sub.plan_id) as Plan;
    const next = db.prepare(
      "SELECT due_date FROM cycles WHERE subscription_id = ? AND status = ? ORDER BY number LIMIT 1",
    ).get(sub.id, SCHEDULED) as { due_date: string } | undefined;
    return {
      id: sub.id, email: sub.customer_email, status: sub.status,
      total: adminTotalRounded(plan.price, sub), nextDue: next?.due_date ?? null,
    };
  });
  return { status: 200, body };
}
