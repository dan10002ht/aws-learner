import assert from "node:assert/strict";
import { TooManySkips } from "../s3-domain/src/domain/subscription.ts";
import { make } from "../s3-domain/test/fixture.ts";
import { openStore } from "../s3-domain/src/adapters/sqlite.ts";
import { administration } from "../s3-domain/src/app/admin.ts";

const sub = make();
sub.skip(1);
sub.skip(3);
assert.throws(() => sub.skip(2), TooManySkips);
assert.equal(sub.snapshot().cycles[1].status, "scheduled");
console.log("gói | chặn kỳ 2");

const { db, store } = openStore(":memory:");
store.save(sub);
const admin = administration(store);
function direct(id: string, numbers: number[]) {
  const update = db.prepare("UPDATE cycles SET status = 'skipped' WHERE subscription_id = ? AND number = ? AND status = 'scheduled'");
  for (const n of numbers) update.run(id, n);
}
const skip = admin.adminSkipCycles;
const before = store.get(sub.id)!.snapshot();
let error: unknown;
try {
  skip(sub.id, [2, 5]);
} catch (e) {
  error = e;
}
const rows = db.prepare("SELECT status FROM cycles WHERE subscription_id = ? ORDER BY number").all(sub.id);
console.log("admin |", rows.map(r => r.status).join(" "));
assert.ok(error instanceof TooManySkips, "admin phải chặn cả lô");
assert.deepEqual(store.get(sub.id)!.snapshot(), before);
db.close();
