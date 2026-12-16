import assert from "node:assert/strict";
import { test } from "node:test";
import { openStore } from "../s2-hexagonal/src/adapters/sqlite.ts";
import type { Billing } from "../s2-hexagonal/src/app/ports.ts";
import { first, schedule, second, sub } from "./fixture.ts";
import { memoryBilling } from "./memory.ts";

function checkOrder(name: string, store: Billing) {
  assert.deepEqual(store.dueCycles(first).map(c => c.number), [1]);
  const numbers = store.dueCycles(second).map(c => c.number);
  console.log(name, numbers.join(", "));
  assert.deepEqual(numbers, [1, 2]);
}

test("SQLite trả kỳ theo số", (t) => {
  const { db, store } = openStore(":memory:");
  t.after(() => db.close());
  store.add(sub);
  for (const cycle of schedule) store.schedule(sub.id, cycle.number, cycle.due);
  checkOrder("SQLite", store);
});

test("kho demo trả kỳ theo số", () => {
  checkOrder("Demo", memoryBilling().store);
});
