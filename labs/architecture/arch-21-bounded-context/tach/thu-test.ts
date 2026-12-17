import assert from "node:assert/strict";
import type { Subscription } from "./thu.ts";
import { collect } from "./thu-rule.ts";

export const sample: Subscription = {
  id: "S7",
  status: "past_due", failures: 1, cents: 1890,
};

export const tests = [
  () => assert.deepEqual(collect(sample, 2, 1890), { id: "S7", cycle: 2 }),
  () => assert.equal(collect(sample, 2, 1800), null),
];
