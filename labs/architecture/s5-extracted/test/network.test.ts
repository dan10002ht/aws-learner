import { test } from "node:test";
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";
import { DatabaseSync } from "node:sqlite";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { mkdtempSync, rmSync } from "node:fs";
import { openSubscriptions } from "../src/subscriptions/api.ts";
import { charges } from "../src/billing/gateway.ts";
import { service } from "./service.ts";
import { weekly } from "./fixture.ts";

for (const fault of ["slow", "lost", "dead"]) {
  test("Delivery " + fault, async t => {
    const server = await service(t, fault);
    const db = new DatabaseSync(":memory:");
    t.after(() => db.close());
    const app = openSubscriptions(db);
    charges.length = 0;
    await app.subs.createSubscription(weekly);
    if (fault === "dead") {
      await server.stop();
      await assert.rejects(app.chargeDueCycles(weekly.startDate), /delivery failed/);
      await app.chargeDueCycles(weekly.startDate);
    } else {
      await app.chargeDueCycles(weekly.startDate);
      await wait(fault === "slow" ? 500 : 30);
      assert.equal(server.attempts(), 2);
    }
    assert.equal(db.prepare("SELECT count(*) AS n FROM cycles WHERE status='paid'").get()!.n, 1);
    assert.equal(charges.length, 1);
    assert.equal(server.orders.prepare("SELECT count(*) AS n FROM deliveries").get()!.n, fault === "dead" ? 0 : 1);
  });
}

test("chặn chuyển khi lệch, bù ba đơn, đổi đọc, quay lại và ngừng ghi cũ", async t => {
  const { orders } = await service(t);
  const dir = mkdtempSync(join(tmpdir(), "migration-"));
  const file = join(dir, "shop.sqlite");
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  function run(step: string, expect = 0, offline = false) {
    const result = spawnSync(process.execPath, ["migrate.ts", ...step.split(" ")], {
      encoding: "utf8", env: { ...process.env, DB_FILE: file, DELIVERY_PORT: offline ? "1" : process.env.DELIVERY_PORT },
    });
    assert.equal(result.status, expect, result.stderr + result.stdout);
    return result.stdout;
  }
  run("seed");
  run("copy");
  run("sell");
  run("dual");
  assert.match(run("check", 2), /missing=1/);
  run("copy");
  assert.match(run("sell 3", 0, true), /deliveryErrors=3/);
  assert.match(run("read-new", 2), /missing=3/);
  assert.match(run("read"), /source=old orders=6/);
  run("repair");
  orders.exec("UPDATE deliveries SET status='sent' WHERE id=1");
  assert.match(run("check", 2), /changed=1/);
  orders.exec("UPDATE deliveries SET status='preparing' WHERE id=1");
  run("read-new");
  assert.match(run("read"), /source=new orders=6/);
  run("rollback");
  run("read-new");
  run("contract");
  run("sell");
  run("sell", 0, true);
  assert.match(run("check", 2), /missing=1/);
  assert.match(run("repair"), /paid=8 old=- new=8/);
  const db = new DatabaseSync(file);
  assert.equal(db.prepare("SELECT count(*) AS n FROM deliveries").get()!.n, 6);
  db.close();
});
