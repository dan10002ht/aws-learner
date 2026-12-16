import assert from "node:assert/strict";
import { test } from "node:test";
import { administration } from "../src/app/admin.ts";
import { billing } from "../src/app/charge.ts";
import type { Administration, Billing, CollectPayment, Subscriptions } from "../src/app/ports.ts";
import { subscriptions } from "../src/app/subscriptions.ts";
import type { Cycle, Subscription } from "../src/app/types.ts";

const weekly = {
  email: "an@example.com", planId: "weekly", quantity: 1, cardToken: "card_ok", startDate: "2030-01-07",
};

function customerFixture() {
  const plan = { id: "weekly", name: "Mỗi tuần", price: 18.9, interval_days: 7 };
  const cycles: Cycle[] = [];
  const messages: string[] = [];
  let sub: Subscription;
  const store: Subscriptions & Administration = {
    plan: () => plan,
    find: () => sub,
    add(value) { sub = value; },
    schedule(subscription_id, number, due_date) {
      cycles.push({ subscription_id, number, due_date, status: "scheduled", amount: null });
    },
    details: () => ({ ...sub, plan_name: plan.name, price: plan.price }),
    orderedCycles: () => cycles,
    skip(_, number) { cycles[number - 1].status = "skipped"; },
    setStatus(_, status) { sub.status = status; },
    cancelScheduled() {
      for (const cycle of cycles) if (cycle.status === "scheduled") cycle.status = "cancelled";
    },
    all: () => [sub],
    nextDue: () => cycles.find((cycle) => cycle.status === "scheduled")?.due_date ?? null,
    skipScheduled(id, number) {
      if (cycles[number - 1]?.status === "scheduled") store.skip(id, number);
    },
  };
  const customer = subscriptions(store, () => "sub-1", async (_, subject) => { messages.push(subject); });
  return { customer, admin: administration(store), messages, cycles };
}

test("mã xác định, lịch sáu kỳ và hai cách làm tròn", async () => {
  const { customer, admin, messages, cycles } = customerFixture();
  assert.deepEqual(await customer.createSubscription({ ...weekly, discountPercent: 25 }), { id: "sub-1" });
  assert.equal(cycles.length, 6);
  assert.equal(cycles[5].due_date, "2030-02-11");
  assert.equal((await customer.getSubscription("sub-1")).total, "14.17");
  assert.equal(admin.listSubscriptions()[0].total, 14.18);
  assert.deepEqual(messages, ["Đã đặt định kỳ"]);
});

test("khách bị chặn ở kỳ giữa, admin vẫn bỏ được kỳ đó", async () => {
  const { customer, admin, cycles } = customerFixture();
  await customer.createSubscription(weekly);
  await customer.skipCycle("sub-1", 1);
  await customer.skipCycle("sub-1", 3);
  assert.deepEqual(await customer.skipCycle("sub-1", 2), { error: "too many skips in a row" });
  admin.adminSkipCycles("sub-1", [2]);
  assert.equal(cycles[1].status, "skipped");
  await customer.pauseSubscription("sub-1");
  assert.deepEqual(await customer.skipCycle("sub-1", 4), { error: "subscription is not active" });
  await customer.cancelSubscription("sub-1");
  assert.deepEqual(cycles.map((c) => c.status), ["skipped", "skipped", "skipped", "cancelled", "cancelled", "cancelled"]);
});

function billingFixture(collect: CollectPayment) {
  const trace: unknown[] = [];
  let failures = 2;
  const store: Billing = {
    dueCycles(today) {
      assert.equal(today, weekly.startDate);
      return [1, 2].map((number) => ({
        id: "sub-1", customer_email: weekly.email, plan_id: weekly.planId, quantity: 1,
        discount_percent: 0, status: "active", card_token: weekly.cardToken, failed_count: 2, number, price: 18.9,
      }));
    },
    failureCount: () => failures,
    recordFailure(cycle, status, count) { failures = count; trace.push([cycle.number, status, count]); },
    recordPayment(cycle, amount) { trace.push([cycle.number, amount]); },
  };
  const charge = billing(store, (token, cents) => {
    trace.push([token, cents]);
    return collect(token, cents);
  }, async (email, subject) => { trace.push([email, subject]); });
  return { trace, charge };
}

test("thu trước, ghi kết quả rồi mới báo khách", async () => {
  const { trace, charge } = billingFixture(async () => ({ ok: true }));
  await charge(weekly.startDate);
  assert.deepEqual(trace, [
    ["card_ok", 1889], [1, 18.9], [weekly.email, "Đã thu tiền kỳ 1"],
    ["card_ok", 1889], [2, 18.9], [weekly.email, "Đã thu tiền kỳ 2"],
  ]);
});

test("thẻ bị từ chối lần thứ ba dẫn tới huỷ", async () => {
  const { trace, charge } = billingFixture(async () => ({ ok: false }));
  await charge(weekly.startDate);
  assert.deepEqual(trace.slice(0, 3), [["card_ok", 1889], [1, "cancelled", 3], [weekly.email, "Đã huỷ vì không thu được tiền"]]);
});

test("lỗi mạng truyền ra ngoài, không ghi, không gửi mail và không thu kỳ sau", async () => {
  const offline = new Error("network offline");
  const { trace, charge } = billingFixture(async () => { throw offline; });
  await assert.rejects(charge(weekly.startDate), (error) => error === offline);
  assert.deepEqual(trace, [["card_ok", 1889]]);
});
