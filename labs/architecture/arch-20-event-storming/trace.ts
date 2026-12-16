import assert from "node:assert/strict";

process.env.DB_FILE = ":memory:";
const { db } = await import("../s0-crud/src/db.ts");
const { createSubscription } = await import("../s0-crud/src/routes/subscriptions.ts");
const { chargeDueCycles } = await import("../s0-crud/src/jobs/charge.ts");
const { charges } = await import("../s0-crud/src/gateway.ts");
const { outbox } = await import("../s0-crud/src/mailer.ts");

const count = Number(process.argv[2]);
const paid = process.argv[3] === "paid";
assert(count === 3 || count === 4);
const created = await createSubscription({
  email: "lab@example.org", planId: "weekly", quantity: 1,
  startDate: "2026-01-01", cardToken: paid ? "card_ok" : "card_declined",
});
assert.equal(created.status, 201);
outbox.length = 0;
db.exec(`
  CREATE TEMP TABLE trace (id INTEGER PRIMARY KEY, n INTEGER, state TEXT, failures INTEGER);
  CREATE TEMP TRIGGER attempt AFTER UPDATE ON cycles WHEN NEW.status = 'failed' BEGIN
    INSERT INTO trace (n) VALUES (NEW.number);
  END;
  CREATE TEMP TRIGGER observe AFTER UPDATE ON subscriptions BEGIN
    UPDATE trace SET state = NEW.status, failures = NEW.failed_count WHERE id = (SELECT MAX(id) FROM trace);
  END;
`);

function show() {
  const sub = db.prepare("SELECT status, failed_count FROM subscriptions").get()!;
  const cycles = db.prepare("SELECT status FROM cycles ORDER BY number").all();
  console.log("Gói:", sub.status, "| lỗi:", sub.failed_count, "| charges:", charges.length, "| outbox:", outbox.length);
  console.log("Kỳ:", cycles.map(row => row.status).join(" "));
}

if (paid) {
  db.exec(`CREATE TEMP TRIGGER stop BEFORE UPDATE ON cycles BEGIN
    SELECT RAISE(ABORT, 'stop');
  END;`);
  await assert.rejects(chargeDueCycles("2026-01-01"), /stop/);
  show();
  db.exec("DROP TRIGGER stop");
  await chargeDueCycles("2026-01-01");
  show();
} else {
  await chargeDueCycles(count === 3 ? "2026-01-15" : "2026-01-22");
  const rows = db.prepare("SELECT * FROM trace ORDER BY id").all();
  assert.equal(rows.length, outbox.length);
  rows.forEach((row, i) => {
    console.log(`Kỳ ${row.n} thu lỗi | ${row.state} | ${outbox[i].subject}`);
  });
  show();
}
db.close();
