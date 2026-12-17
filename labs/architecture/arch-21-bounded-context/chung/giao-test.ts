import assert from "node:assert/strict";
import type { Subscription } from "./model.ts";
import { label } from "./giao-rule.ts";

export const sample: Subscription = {
  id: "S7",
  status: "past_due", failures: 1, cents: 1890,
  address: "12 Lê Lợi", bags: 2,
};

export const tests = [
  () => assert.equal(label(sample, { id: "S7", cycle: 2 }), "12 Lê Lợi / 2 túi / kỳ 2"),
  () => assert.equal(label(sample, { id: "S8", cycle: 2 }), null),
];
