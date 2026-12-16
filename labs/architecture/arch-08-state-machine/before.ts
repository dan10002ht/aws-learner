import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { events, states, type State, type Event } from "./types.ts";
import { transition } from "./table.ts";

process.env.DB_FILE = ":memory:";
const { db } = await import("../s1-clean/src/db.ts");
const { pauseSubscription, cancelSubscription } = await import("../s1-clean/src/routes/subscriptions.ts");
const { chargeDueCycles } = await import("../s1-clean/src/jobs/charge.ts");
const { outbox } = await import("../s1-clean/src/mailer.ts");
const server = readFileSync(new URL("../s1-clean/src/server.ts", import.meta.url), "utf8");
assert.doesNotMatch(server, /resume/i);

function seed(status: State, token: string, count: number) {
  db.exec("DELETE FROM cycles; DELETE FROM subscriptions; DELETE FROM deliveries");
  outbox.length = 0;
  const failures = status === "past_due" ? 1 : 0;
  db.prepare("INSERT INTO subscriptions VALUES ('s', 'a@example.org', 'weekly', 1, 0, ?, ?, ?)")
    .run(status, token, failures);
  for (let i = 1; i <= count; i++) {
    db.prepare("INSERT INTO cycles VALUES ('s', ?, ?, 'scheduled', NULL)").run(i, "2026-01-0" + i);
  }
  return failures;
}

function current() {
  return db.prepare("SELECT status, failed_count FROM subscriptions WHERE id='s'").get() as {
    status: State; failed_count: number
  };
}

async function observe(event: Event) {
  if (event === "resume") return "missing";
  if (event === "pause" || event === "cancel") {
    const reply = event === "pause" ? await pauseSubscription("s") : await cancelSubscription("s");
    assert.ok([200, 409].includes(reply.status));
    return reply.status === 409 ? "reject" : current().status;
  }
  await chargeDueCycles("2026-01-04");
  const cycle = db.prepare("SELECT status FROM cycles WHERE number=1").get();
  if (cycle?.status === "scheduled") return "reject";
  assert.equal(cycle?.status, event === "fail" ? "failed" : "paid");
  return current().status;
}

let missing = 0;
let different = 0;
console.log("state", ...events);
for (const status of states) {
  const row = [];
  for (const event of events) {
    const failures = seed(status, event === "fail" ? "card_declined" : "card_ok", 1);
    const actual = await observe(event);
    const expected = transition({ status, failures }, event)?.status ?? "reject";
    if (actual === "missing") missing++;
    else if (actual !== expected) different++;
    row.push(actual);
  }
  console.log(status, ...row);
}
console.log("Thiếu:", missing, "khác:", different);
assert.deepEqual([missing, different], [4, 3]);

seed("active", "card_declined", 4);
await chargeDueCycles("2026-01-04");
const { status, failed_count } = current();
const failed = db.prepare("SELECT number FROM cycles WHERE status='failed'").all().length;
const notices = outbox.filter(mail => mail.subject.startsWith("Đã huỷ")).length;
console.log("Kỳ thất bại:", failed, "thư huỷ:", notices, "lỗi:", failed_count, status);
assert.deepEqual([failed, notices, failed_count, status], [4, 2, 4, "cancelled"]);
db.close();
