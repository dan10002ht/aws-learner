import assert from "node:assert/strict";
import { mock } from "node:test";
import { openStore } from "../s3-domain/src/adapters/sqlite.ts";
import { administration } from "../s3-domain/src/app/admin.ts";
import { make } from "../s3-domain/test/fixture.ts";
import { listThroughRoot } from "./truoc.ts";

const { db, store } = openStore(":memory:");
const a = make("a");
a.skip(1);
const b = make("b");
b.change("pause");
const c = make("c");
c.change("cancel");
for (const sub of [a, b, c]) store.save(sub);
db.exec("UPDATE subscriptions SET discount_percent = 25 WHERE id = 'b'");
const expected = [
  { id: "a", email: "an@example.com", status: "active", nextDue: "2030-01-14", total: 18.9 },
  { id: "b", email: "an@example.com", status: "paused", nextDue: "2030-01-07", total: 14.18 },
  { id: "c", email: "an@example.com", status: "cancelled", nextDue: null, total: 18.9 },
];

function measure(label: string, list: () => typeof expected, count: number) {
  const spy = mock.method(db, "prepare");
  const rows = list();
  const calls = spy.mock.callCount();
  spy.mock.restore();
  assert.deepEqual(rows, expected);
  assert.equal(calls, count);
  console.log(label, "| prepare:", calls, "|", rows.map(r => [r.id, r.nextDue ?? "null", r.total].join("/")).join(" "));
  return rows;
}

const before = measure("qua gói", () => listThroughRoot(db, store), 10);
if (process.argv[2] === "sau") {
  const after = measure("đọc thẳng", administration(store).listSubscriptions, 1);
  assert.deepEqual(after, before);
}
db.close();
