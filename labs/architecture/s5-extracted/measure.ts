import assert from "node:assert/strict";
import { cpus, platform, arch } from "node:os";
import { DatabaseSync } from "node:sqlite";
import { openSubscriptions as s4 } from "../s4-modular/src/subscriptions/api.ts";
import { openSubscriptions as s5 } from "./src/subscriptions/api.ts";
import { weekly } from "./test/fixture.ts";
import { service } from "./test/service.ts";

const cleanup: Array<() => Promise<void>> = [];
const remote = await service({ after(fn) { cleanup.push(fn as () => Promise<void>); } });
console.log(process.version, platform(), arch(), cpus()[0]?.model);
console.log("version p50_ms p95_ms orders");
try {
  for (const open of [s4, s5]) {
    const db = new DatabaseSync(":memory:");
    const app = open(db);
    const times: number[] = [];
    for (let i = -10; i < 100; i++) {
      await app.subs.createSubscription(weekly);
      const start = performance.now();
      await app.chargeDueCycles(weekly.startDate);
      if (i >= 0) times.push(performance.now() - start);
    }
    const orders = (open === s4 ? db : remote.orders).prepare("SELECT count(*) AS n FROM deliveries").get()!.n;
    assert.equal(orders, 110);
    times.sort((a, b) => a - b);
    console.log(open === s4 ? "s4" : "s5", times[49].toFixed(3), times[94].toFixed(3), orders);
    db.close();
  }
} finally {
  for (const fn of cleanup) await fn();
}
