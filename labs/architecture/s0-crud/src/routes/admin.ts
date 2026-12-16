import { db } from "../db.ts";

type Reply = { status: number; body: unknown };

// Màn hỗ trợ khách: nhân viên bỏ nhiều kỳ một lúc.
export async function adminSkipCycles(id: string, numbers: number[]): Promise<Reply> {
  const sub = db.prepare("SELECT * FROM subscriptions WHERE id = ?").get(id) as any;
  if (!sub) return { status: 404, body: { error: "not found" } };
  for (const n of numbers) {
    db.prepare("UPDATE cycles SET status = 'skipped' WHERE subscription_id = ? AND number = ? AND status = 'scheduled'").run(id, n);
  }
  return { status: 200, body: { ok: true } };
}

export async function listSubscriptions(): Promise<Reply> {
  const rows = db.prepare("SELECT * FROM subscriptions").all() as any[];
  const out = [];
  for (const s of rows) {
    const plan = db.prepare("SELECT * FROM plans WHERE id = ?").get(s.plan_id) as any;
    const next = db.prepare(
      "SELECT due_date FROM cycles WHERE subscription_id = ? AND status = 'scheduled' ORDER BY number LIMIT 1",
    ).get(s.id) as any;
    const total = Math.round(plan.price * s.quantity * (1 - s.discount_percent / 100) * 100) / 100;
    out.push({ id: s.id, email: s.customer_email, status: s.status, total, nextDue: next?.due_date ?? null });
  }
  return { status: 200, body: out };
}
