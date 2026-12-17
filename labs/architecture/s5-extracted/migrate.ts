import { DatabaseSync } from "node:sqlite";
import { key, phase, remoteOrders, send, type Order } from "./src/delivery/api.ts";
import { openSubscriptions } from "./src/subscriptions/api.ts";
import { weekly } from "./test/fixture.ts";

const action = process.argv[2];
const db = new DatabaseSync(process.env.DB_FILE ?? "subscriptions.sqlite");
db.exec("PRAGMA busy_timeout=3000");
if (action === "seed") {
  if (db.prepare("SELECT 1 FROM sqlite_master WHERE type='table'").get()) throw Error("need empty database");
  const { openSubscriptions: s4 } = await import("../s4-modular/src/subscriptions/api.ts");
  await sell(s4(db), 2);
  db.close();
  process.exit(0);
}
const app = openSubscriptions(db);
const mode = phase(db);
const legacy = () => db.prepare("SELECT * FROM deliveries ORDER BY id").all() as Order[];
const paid = () => db.prepare(`SELECT subscription_id, number AS cycle_number, 'preparing' AS status
  FROM cycles WHERE status='paid'`).all() as Order[];

async function sell(shop: typeof app, count: number) {
  if (!Number.isSafeInteger(count) || count < 1 || count > 100) throw Error("need 1..100");
  let errors = 0;
  for (let i = 0; i < count; i++) {
    await shop.subs.createSubscription(weekly);
    try {
      await shop.chargeDueCycles(weekly.startDate);
    } catch (e) {
      if (!(e instanceof Error && e.message === "delivery failed")) throw e;
      errors++;
    }
  }
  console.log("sold=" + count, "deliveryErrors=" + errors);
}

function index(rows: Order[]) {
  const map = new Map<string, Order>();
  for (const row of rows) {
    if (!row.subscription_id || !Number.isSafeInteger(row.cycle_number) || !row.status) throw Error("invalid row");
    map.set(key(row), row);
  }
  return map;
}

async function audit(repair = false) {
  const expected = index(paid());
  const old = mode === "new" ? [] : legacy();
  const source = index(old);
  const target = index(await remoteOrders());
  if (repair && source.size === old.length) {
    for (const [id, row] of expected) {
      if (mode !== "new" && !source.has(id)) {
        db.prepare("INSERT INTO deliveries(subscription_id, cycle_number, status) VALUES (?, ?, ?)")
          .run(row.subscription_id, row.cycle_number, row.status);
      }
      if (!target.has(id)) await send(source.get(id) ?? row);
    }
    return audit();
  }
  let missing = 0, extra = 0, changed = 0, legacyGap = 0;
  for (const id of expected.keys()) {
    if (!target.has(id)) missing++;
    if (mode !== "new" && !source.has(id)) legacyGap++;
  }
  for (const id of source.keys()) if (!expected.has(id)) legacyGap++;
  for (const [id, row] of target) {
    if (!expected.has(id)) extra++;
    if (source.has(id) && source.get(id)!.status !== row.status) changed++;
  }
  const duplicates = old.length - source.size;
  const diff = missing + extra + changed + legacyGap + duplicates;
  console.log(`paid=${expected.size} old=${mode === "new" ? "-" : old.length} new=${target.size} missing=${missing} extra=${extra} changed=${changed} legacyGap=${legacyGap} duplicates=${duplicates} diff=${diff}`);
  if (diff) process.exitCode = 2;
  return diff;
}

function switchTo(next: string) {
  if (phase(db) !== mode) throw Error("phase changed");
  db.prepare("INSERT OR REPLACE INTO migration VALUES(1, ?)").run(next);
  console.log(mode + " -> " + next);
}

try {
  if (action === "sell") await sell(app, Number(process.argv[3] ?? 1));
  else if (action === "read") {
    const remote = mode === "read-new" || mode === "new";
    const rows = remote ? await remoteOrders() : legacy();
    console.log("source=" + (remote ? "new" : "old"), "orders=" + rows.length);
  } else if (action === "copy" && mode !== "new") {
    const rows = legacy();
    if (index(rows).size !== rows.length) throw Error("duplicate legacy keys");
    for (const row of rows) await send({ subscription_id: row.subscription_id, cycle_number: row.cycle_number, status: row.status });
    console.log("sent=" + rows.length);
  } else if (action === "dual" && mode === "old") switchTo("dual");
  else if (action === "rollback" && mode === "read-new") switchTo("dual");
  else if (["check", "repair", "read-new", "contract"].includes(action)) {
    db.exec("BEGIN IMMEDIATE");
    if (phase(db) !== mode) throw Error("phase changed");
    if (action === "read-new" && mode !== "dual" || action === "contract" && mode !== "read-new") {
      throw Error("wrong phase");
    }
    if (!await audit(action === "repair")) {
      if (action === "read-new") switchTo("read-new");
      if (action === "contract") switchTo("new");
    }
    db.exec("COMMIT");
  } else throw Error("unknown step or wrong phase: " + mode);
} finally {
  db.close();
}
