import assert from "node:assert/strict";
import { test } from "node:test";
import { Money } from "../src/subscriptions/domain/money.ts";
import { Subscription, TooManySkips } from "../src/subscriptions/domain/subscription.ts";
import { make, weekly } from "./fixture.ts";

test("Money làm tròn nửa cent lên đúng một lần sau khi nhân số lượng", () => {
  const price = new Money(1890);
  assert.equal(price.total(1, 25).cents, 1418);
  assert.equal(price.total(2, 25).cents, 2835);
  assert.equal(price.total(1, 12.5).display(), "16.54");
  assert.equal(price.display(), "18.90");
  assert.throws(() => new Money(0.1));
  assert.throws(() => price.total(1, -1));
  assert.throws(() => price.total(Number.MAX_SAFE_INTEGER, 0));
  assert.ok(Object.isFrozen(price));
});

test("bỏ kỳ giữa bị chặn, snapshot hai chiều tách biệt", () => {
  const input = make().snapshot();
  const sub = new Subscription(input);
  input.cycles[1].status = "paid";
  sub.skip(1);
  sub.skip(3);
  sub.snapshot().cycles[0].status = "scheduled";
  assert.throws(() => sub.skip(2), TooManySkips);
  assert.equal(sub.snapshot().cycles[1].status, "scheduled");
  sub.skip(4);
  const invalid = sub.snapshot();
  invalid.cycles[1].status = "skipped";
  assert.throws(() => new Subscription(invalid), TooManySkips);
});

test("chỉ mở lại từ paused, không thu gói tạm dừng hay đã huỷ", () => {
  const sub = make();
  assert.throws(() => sub.change("resume"));
  sub.change("pause");
  assert.equal(sub.change("pause"), undefined);
  assert.throws(() => sub.skip(1));
  assert.throws(() => sub.record(1, weekly.startDate, null));
  sub.change("resume");
  assert.equal(sub.canCollect(1, weekly.startDate), true);
  sub.change("cancel");
  assert.equal(sub.change("cancel"), undefined);
  assert.throws(() => sub.change("resume"));
  assert.equal(sub.canCollect(1, weekly.startDate), false);
});

test("past_due không cho pause, thu lại được thì xoá bộ đếm", () => {
  const sub = make();
  sub.record(1, weekly.startDate, null);
  assert.throws(() => sub.change("pause"), /past_due/);
  sub.record(1, weekly.startDate, new Money(1890));
  assert.equal(sub.snapshot().failed_count, 0);
  assert.equal(sub.snapshot().status, "active");
  assert.throws(() => sub.skip(1), /paid/);
});
