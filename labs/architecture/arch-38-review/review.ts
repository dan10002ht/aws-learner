import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { cpus, platform, arch } from "node:os";
import { openSubscriptions as s4 } from "../s4-modular/src/subscriptions/api.ts";
import { openSubscriptions as s5 } from "../s5-extracted/src/subscriptions/api.ts";
import { outbox as mail4 } from "../s4-modular/src/subscriptions/adapters/mailer.ts";
import { outbox as mail5 } from "../s5-extracted/src/subscriptions/adapters/mailer.ts";
import { weekly } from "../s5-extracted/test/fixture.ts";
import { service } from "../s5-extracted/test/service.ts";

type Open = typeof s5 | typeof s4;
async function lists(open: Open) {
  const db = new DatabaseSync(":memory:");
  const { subs, admin } = open(db);
  const ids = new Set<string>();
  for (let i = 0; i < 1000; i++) {
    const { id } = await subs.createSubscription({ ...weekly, email: "an" + i + "@example.com" });
    assert.ok(id);
    ids.add(id);
  }
  assert.equal(ids.size, 1000);
  const times: number[] = [];
  let full = 0;
  for (let i = -10; i < 100; i++) {
    const start = performance.now();
    const rows = admin.listSubscriptions();
    const elapsed = performance.now() - start;
    if (i < 0) continue;
    times.push(elapsed);
    if (rows.length === 1000) full++;
  }
  times.sort((a, b) => a - b);
  console.log("full=" + full, "within5=" + times.filter(t => t <= 5).length,
    "p50_ms=" + times[49].toFixed(3), "p95_ms=" + times[94].toFixed(3));
  const cancelled = [...ids][499];
  await subs.change(cancelled, "cancel");
  let correct = 0;
  let badDates = 0;
  for (let i = 0; i < 100; i++) {
    const rows = admin.listSubscriptions();
    const unique = new Set(rows.map(row => row.id));
    const wrong = rows.filter(r => r.nextDue !== (r.id === cancelled ? null : weekly.startDate));
    badDates += wrong.length;
    if (rows.length === 1000 && unique.size === 1000 && rows.every(r => ids.has(r.id)) && !wrong.length) correct++;
  }
  console.log("correct=" + correct, "badDates=" + badDates);
  db.close();
}

async function cancellation(open: Open, manual: boolean) {
  const db = new DatabaseSync(":memory:");
  const mail = open === s4 ? mail4 : mail5;
  mail.length = 0;
  const { subs, chargeDueCycles } = open(db);
  const { id } = await subs.createSubscription(weekly);
  assert.ok(id);
  await subs.change(id, 2);
  await chargeDueCycles(weekly.startDate);
  db.exec("UPDATE subscriptions SET card_token='card_declined'");
  for (let i = 0; i < (manual ? 1 : 3); i++) await chargeDueCycles("2030-01-21");
  if (manual) await subs.change(id, "cancel");
  const result = subs.getSubscription(id);
  assert.equal(result.status, "cancelled");
  const statuses = result.cycles!.map(c => c.status);
  const expected = ["Đã đặt định kỳ", "Đã bỏ qua kỳ 2", "Đã thu tiền kỳ 1", "Thu tiền không thành công"];
  if (!manual) expected.push("Thu tiền không thành công");
  expected.push(manual ? "Đã huỷ" : "Đã huỷ vì không thu được tiền");
  assert.deepEqual(mail, expected.map(subject => ({ to: weekly.email, subject })));
  console.log(manual ? "customer" : "automatic", statuses.join(","), "mail=" + mail.length,
    "rule=" + (statuses.join(",") === "paid,skipped,cancelled,cancelled,cancelled,cancelled" ? "PASS" : "FAIL"));
  db.close();
}

const cleanup: Array<() => Promise<void>> = [];
console.log(process.version, platform(), arch(), cpus()[0]?.model);
try {
  for (const open of [s4, s5]) {
    console.log(open === s4 ? "s4" : "s5");
    if (!process.argv.includes("--rule")) await lists(open);
    if (!process.argv.includes("--lists")) {
      if (open === s5) await service({ after(fn) { cleanup.push(fn as () => Promise<void>); } });
      await cancellation(open, true);
      await cancellation(open, false);
    }
  }
} finally {
  for (const fn of cleanup) await fn();
}
