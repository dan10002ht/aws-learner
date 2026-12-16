import test from "node:test";
import assert from "node:assert/strict";
import { collect } from "./sau/billing.ts";
import { charges } from "./gateway.ts";
import { receipts } from "./data.ts";
import { job, admin } from "./sau/callers.ts";

test("hai nơi gọi cùng thu và gửi biên lai", async () => {
  assert.equal(await job("s1", 1), "paid");
  assert.equal(await admin("s2", 1), "paid");
  assert.deepEqual(charges.map(c => c.cents), [1889, 1889]);
  assert.deepEqual(receipts, ["s1/1 s1@example.org", "s2/1 s2@example.org"]);
});

test("chặn cờ lạ trước khi thu", async () => {
  const before = charges.length;
  const extra = { id: "s1", number: 1, preview: true };
  await assert.rejects(collect(extra), TypeError);
  assert.equal(charges.length, before);
});

test("thẻ bị từ chối không được báo thành công", async () => {
  const before = [charges.length, receipts.length];
  await assert.rejects(admin("s3", 1), /declined/);
  assert.deepEqual([charges.length, receipts.length], before);
});
