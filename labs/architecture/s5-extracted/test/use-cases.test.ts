import assert from "node:assert/strict";
import { test } from "node:test";
import { renewals } from "../src/subscriptions/app/charge.ts";
import { afterCommit } from "../src/subscriptions/app/events.ts";
import type { Schedule, CollectPayment } from "../src/subscriptions/app/ports.ts";
import { Subscription } from "../src/subscriptions/domain/subscription.ts";
import { make } from "./fixture.ts";

function fixture(ids: string[], count: number, collect: CollectPayment) {
  const trace: string[] = [];
  const data = new Map(ids.map(id => [id, make(id).snapshot()]));
  const store: Schedule = {
    plan: id => ({ id, name: "Mỗi tuần", interval_days: 7, price_cents: 1890 }),
    get: id => new Subscription(data.get(id)!),
    save(sub) {
      trace.push("save " + sub.id);
      data.set(sub.id, sub.snapshot());
    },
    dueCycles: () => ids.flatMap(id => Array.from({ length: count }, (_, i) => ({ id, number: i + 1 }))),
  };
  const publish = afterCommit((id, n) => { trace.push("deliver " + id + ":" + n); },
    async (_, subject) => { trace.push(subject); });
  const charge = renewals(store, (token, cents, key) => {
    trace.push("collect " + key + " " + cents);
    return collect(token, cents, key);
  }, publish);
  return { trace, store, data, run: () => charge("2030-01-28") };
}

test("chốt trước khi giao và gửi mail, lỗi lưu không phát event", async () => {
  const { run, trace, store } = fixture(["a"], 1, async () => ({ ok: true }));
  const save = store.save;
  store.save = () => { throw new Error("rollback"); };
  await assert.rejects(run(), /rollback/);
  assert.deepEqual(trace, ["collect a:1 1890"]);
  store.save = save;
  await run();
  assert.deepEqual(trace.slice(1), ["collect a:1 1890", "save a", "deliver a:1", "Đã thu tiền kỳ 1"]);
});

test("lỗi mạng giữ nguyên gói, hoãn kỳ sau và vẫn thu gói khác", async () => {
  const { run, trace, data } = fixture(["a", "b"], 2, async token => {
    if (token === "a") throw new Error("offline");
    return { ok: true };
  });
  await run();
  assert.deepEqual(data.get("a"), make("a").snapshot());
  assert.deepEqual(trace, ["collect a:1 1890",
    "collect b:1 1890", "save b", "deliver b:1", "Đã thu tiền kỳ 1",
    "collect b:2 1890", "save b", "deliver b:2", "Đã thu tiền kỳ 2"]);
});

test("huỷ lần từ chối thứ ba, không gọi cổng kỳ bốn, chỉ một thư huỷ", async () => {
  const { run, trace, data } = fixture(["a"], 4, async () => ({ ok: false }));
  await run();
  assert.equal(trace.filter(s => s.startsWith("collect")).length, 3);
  assert.equal(trace.filter(s => s.startsWith("Đã huỷ")).length, 1);
  assert.deepEqual(data.get("a")!.cycles.map(c => c.status),
    ["failed", "failed", "failed", "cancelled", "cancelled", "cancelled"]);
});
