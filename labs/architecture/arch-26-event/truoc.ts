import assert from "node:assert/strict";
import { openStore } from "../s2-hexagonal/src/adapters/sqlite.ts";
import { subscriptions } from "../s2-hexagonal/src/app/subscriptions.ts";
import { billing } from "../s2-hexagonal/src/app/charge.ts";
import { weekly } from "../s3-domain/test/fixture.ts";

const { db, store } = openStore(":memory:");
await subscriptions(store, () => "a", async () => {}).createSubscription(weekly);
const trace: string[] = [];
const charge = billing({
  ...store,
  recordPayment(cycle, amount) {
    store.recordPayment(cycle, amount);
    trace.push("recordPayment");
  },
}, async () => {
  trace.push("collect");
  return { ok: true };
}, async () => { trace.push("mail"); });
await charge(weekly.startDate);
const orders = db.prepare("SELECT * FROM deliveries").all();
console.log(trace.join(" → "), "| đơn:", orders.length);
assert.deepEqual(trace, ["collect", "recordPayment", "mail"]);
assert.equal(orders.length, 1);
assert.equal(orders[0].status, "preparing");
db.close();
