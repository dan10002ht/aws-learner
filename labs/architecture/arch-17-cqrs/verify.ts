import assert from "node:assert/strict";
import { fixture } from "./fixture.ts";

const { db, app, add, truoc, sau } = fixture();
assert.deepEqual(sau(), []);
const first = await add("weekly", 25);
const second = await add("monthly", 10, 2);
const third = await add();
await app.skipCycle(first, 1);
await app.cancelSubscription(second);
db.prepare("DELETE FROM cycles WHERE subscription_id = ?").run(third);
db.prepare("UPDATE cycles SET due_date = '2031-02-01' WHERE subscription_id = ? AND number = 2").run(first);
const expected = truoc();
const actual = sau();
console.log("nextDue", expected[0].nextDue, actual[0].nextDue);
assert.deepEqual(expected.map((r) => r.nextDue), ["2031-02-01", null, null]);
assert.equal(expected[0].total, 14.18);
assert.deepEqual(actual, expected);
assert.equal(JSON.stringify(actual), JSON.stringify(expected));
if (process.argv.includes("--column")) {
  assert.deepEqual(actual.map((r) => r.skippedCount), [1, 0, 0]);
}
console.log(JSON.stringify(actual[0]));
console.log("Khớp từng trường và thứ tự.");
db.close();
