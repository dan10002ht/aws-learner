export type Gateway = (token: string, cents: number) => Promise<{ ok: boolean }>;
export type Mailer = (to: string, subject: string) => Promise<void>;

// Rút từ s1-clean/src/jobs/charge.ts. Dùng mảng thay SQL và nhận cents đã tính.
export type Cycle = {
  number: number;
  card_token: string;
  cents: number;
  customer_email: string;
  failed_count: number;
  status: string;
};

export async function chargeDueCycles(cycles: Cycle[], chargeCard: Gateway, sendMail: Mailer) {
  for (const cycle of cycles) {
    if (cycle.status !== "active" && cycle.status !== "past_due") continue;
    const result = await chargeCard(cycle.card_token, cycle.cents);
    if (result.ok) {
      cycle.failed_count = 0;
      cycle.status = "active";
      await sendMail(cycle.customer_email, "Đã thu tiền kỳ " + cycle.number);
    } else {
      cycle.status = ++cycle.failed_count >= 3 ? "cancelled" : "past_due";
      await sendMail(cycle.customer_email, cycle.status === "cancelled"
        ? "Đã huỷ vì không thu được tiền"
        : "Thu tiền không thành công");
    }
  }
}
