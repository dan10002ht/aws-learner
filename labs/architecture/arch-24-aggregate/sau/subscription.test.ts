import { test } from "node:test";
import assert from "node:assert/strict";
import { openTwo } from "../db.ts";
import { Conflict, SubscriptionRepository } from "./repository.ts";
import { Subscription, TooManySkips } from "./subscription.ts";

const make = (...statuses: ("scheduled" | "skipped" | "paid")[]) =>
  new Subscription({ id: "s1", version: 1, cycles: statuses.map((status, i) => ({ number: i + 1, status })) });

test("bỏ kỳ ở giữa hai kỳ đã bỏ thì bị chặn, trạng thái giữ nguyên", () => {
  const sub = make("skipped", "scheduled", "skipped");
  assert.throws(() => sub.skip(2), TooManySkips);
  assert.equal(sub.snapshot().cycles[1].status, "scheduled");
});

test("kỳ đã thu tiền không bỏ được", () => {
  assert.throws(() => make("paid").skip(1));
});

test("sửa snapshot không đổi được aggregate", () => {
  const sub = make("scheduled");
  sub.snapshot().cycles[0].status = "skipped";
  assert.equal(sub.snapshot().cycles[0].status, "scheduled");
});

test("hai request sửa hai kỳ khác nhau vẫn xung đột ở root", () => {
  const [a, b] = openTwo();
  const repoA = new SubscriptionRepository(a);
  const repoB = new SubscriptionRepository(b);
  const x = repoA.get("s1");
  const y = repoB.get("s1");
  x.skip(1);
  repoA.save(x);
  y.skip(4);
  assert.throws(() => repoB.save(y), Conflict);
});
