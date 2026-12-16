import assert from "node:assert/strict";
import { test } from "node:test";
import { billing } from "../s2-hexagonal/src/app/charge.ts";
import { first } from "./fixture.ts";
import { memoryBilling } from "./memory.ts";

test("ngày đầu chỉ thu kỳ 1, chạy lại không tạo thêm đơn", async () => {
  const { store, deliveries } = memoryBilling();
  const cents: number[] = [];
  const charge = billing(store, async (_, value) => {
    cents.push(value);
    return { ok: true };
  }, async () => {});
  await charge(first);
  await charge(first);
  assert.deepEqual(cents, [1889]);
  assert.deepEqual(deliveries, [{ number: 1, amount: 18.9 }]);
});
