import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { delivery } from "../src/delivery/store.ts";

test("mở đơn chỉ cần mã gói và số kỳ, không cần bảng thu tiền hay lịch", t => {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  const deliver = delivery(db);
  deliver("S7", 2);
  const row = db.prepare("SELECT subscription_id, cycle_number, status FROM deliveries").get();
  assert.deepEqual({ ...row }, { subscription_id: "S7", cycle_number: 2, status: "preparing" });
});
