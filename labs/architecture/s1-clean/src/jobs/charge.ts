import { db, type Subscription } from "../db.ts";
import { chargeCard } from "../gateway.ts";
import { sendMail } from "../mailer.ts";
import { chargeWithFlooredCents } from "../pricing.ts";
import { ACTIVE, CANCELLED, FAILED, PAID, PAST_DUE, PREPARING, SCHEDULED } from "../status.ts";

const FAILURE_LIMIT = 3;
type DueCycle = Subscription & { number: number; price: number };

function dueCycles(today: string) {
  return db.prepare(`
    SELECT c.number, s.*, p.price
    FROM cycles c JOIN subscriptions s ON s.id = c.subscription_id JOIN plans p ON p.id = s.plan_id
    WHERE c.status IN (?, ?) AND c.due_date <= ? ORDER BY s.id, c.number
  `).all(SCHEDULED, FAILED, today) as DueCycle[];
}

function recordPayment(cycle: DueCycle, amount: number) {
  db.prepare("UPDATE cycles SET status = ?, amount = ? WHERE subscription_id = ? AND number = ?")
    .run(PAID, amount, cycle.id, cycle.number);
  db.prepare("UPDATE subscriptions SET status = ?, failed_count = 0 WHERE id = ?").run(ACTIVE, cycle.id);
  db.prepare("INSERT INTO deliveries (subscription_id, cycle_number, status) VALUES (?, ?, ?)")
    .run(cycle.id, cycle.number, PREPARING);
}

function recordFailure(cycle: DueCycle) {
  const current = db.prepare("SELECT failed_count FROM subscriptions WHERE id = ?")
    .get(cycle.id) as Pick<Subscription, "failed_count">;
  const failures = current.failed_count + 1;
  const status = failures >= FAILURE_LIMIT ? CANCELLED : PAST_DUE;
  db.prepare("UPDATE cycles SET status = ? WHERE subscription_id = ? AND number = ?")
    .run(FAILED, cycle.id, cycle.number);
  db.prepare("UPDATE subscriptions SET status = ?, failed_count = ? WHERE id = ?")
    .run(status, failures, cycle.id);
  return status;
}

export async function chargeDueCycles(today: string) {
  for (const cycle of dueCycles(today)) {
    if (cycle.status !== ACTIVE && cycle.status !== PAST_DUE) continue;
    const { amount, cents } = chargeWithFlooredCents(cycle.price, cycle);
    const result = await chargeCard(cycle.card_token, cents);
    if (result.ok) {
      recordPayment(cycle, amount);
      await sendMail(cycle.customer_email, "Đã thu tiền kỳ " + cycle.number);
    } else {
      const status = recordFailure(cycle);
      await sendMail(cycle.customer_email, status === CANCELLED
        ? "Đã huỷ vì không thu được tiền"
        : "Thu tiền không thành công");
    }
  }
}
