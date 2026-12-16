import { db } from "../db.ts";
import { chargeCard } from "../gateway.ts";
import { sendMail } from "../mailer.ts";

// Chạy mỗi ngày: thu tiền các kỳ đã tới hạn.
export async function chargeDueCycles(today: string) {
  const rows = db.prepare(`
    SELECT c.number, c.status AS cycle_status, s.*, p.price
    FROM cycles c JOIN subscriptions s ON s.id = c.subscription_id JOIN plans p ON p.id = s.plan_id
    WHERE c.status IN ('scheduled', 'failed') AND c.due_date <= ? ORDER BY s.id, c.number
  `).all(today) as any[];
  for (const r of rows) {
    if (r.status !== "active" && r.status !== "past_due") continue;
    const amount = r.price * r.quantity * (1 - r.discount_percent / 100);
    const result = await chargeCard(r.card_token, Math.floor(amount * 100));
    if (result.ok) {
      db.prepare("UPDATE cycles SET status = 'paid', amount = ? WHERE subscription_id = ? AND number = ?").run(amount, r.id, r.number);
      db.prepare("UPDATE subscriptions SET status = 'active', failed_count = 0 WHERE id = ?").run(r.id);
      db.prepare("INSERT INTO deliveries (subscription_id, cycle_number, status) VALUES (?, ?, 'preparing')").run(r.id, r.number);
      await sendMail(r.customer_email, "Đã thu tiền kỳ " + r.number);
    } else {
      const failed = (db.prepare("SELECT failed_count FROM subscriptions WHERE id = ?").get(r.id) as any).failed_count + 1;
      db.prepare("UPDATE cycles SET status = 'failed' WHERE subscription_id = ? AND number = ?").run(r.id, r.number);
      if (failed >= 3) {
        db.prepare("UPDATE subscriptions SET status = 'cancelled', failed_count = ? WHERE id = ?").run(failed, r.id);
        await sendMail(r.customer_email, "Đã huỷ vì không thu được tiền");
      } else {
        db.prepare("UPDATE subscriptions SET status = 'past_due', failed_count = ? WHERE id = ?").run(failed, r.id);
        await sendMail(r.customer_email, "Thu tiền không thành công");
      }
    }
  }
}
