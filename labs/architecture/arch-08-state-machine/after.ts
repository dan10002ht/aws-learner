import assert from "node:assert/strict";
import { states, events } from "./types.ts";
import { canCharge, transition, type Subscription } from "./table.ts";
import { daily, doubling, nextHour } from "./retry.ts";

const expected = [
  ["paused", null, "past_due", "active", "cancelled"],
  [null, "active", null, null, "cancelled"],
  [null, null, "past_due", "active", "cancelled"],
  [null, null, null, null, null]
];
const actual = states.map(status => events.map(event =>
  transition({ status, failures: status === "past_due" ? 1 : 0 }, event)?.status ?? null
));
assert.deepEqual(actual, expected);
console.log("Đúng", actual.flat().length, "ô, mở lại:", actual[1][1]);
assert.deepEqual(transition({ status: "past_due", failures: 2 }, "pay"), { status: "active", failures: 0 });

let sub: Subscription = { status: "active", failures: 0 };
let calls = 0;
let notices = 0;
for (let cycle = 1; cycle <= 4; cycle++) {
  if (!canCharge(sub.status)) break;
  calls++;
  const next = transition(sub, "fail");
  assert.ok(next);
  sub = next;
  if (sub.status === "cancelled") notices++;
}
assert.deepEqual([calls, notices, sub.failures, sub.status], [3, 1, 3, "cancelled"]);
console.log("Lượt thu:", calls, "thư huỷ:", notices, "lỗi:", sub.failures, sub.status);
for (const delay of [daily, doubling]) {
  const first = nextHour(0, 1, delay);
  const second = nextHour(first, 2, delay);
  console.log(delay.name, first, second);
}
