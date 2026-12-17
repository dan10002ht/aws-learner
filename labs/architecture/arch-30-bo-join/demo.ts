import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import * as api from "./src/delivery/api.ts";
import { openStore } from "./src/subscriptions/adapters/sqlite.ts";
import * as support from "./src/subscriptions/support.ts";

const db = new DatabaseSync(":memory:");
openStore(db);
for (const id of ["A", "B", "C"]) {
  db.prepare("INSERT INTO subscriptions (id, status, version) VALUES (?, 'active', 1)").run(id);
}
const before = "joined" in support;
const warehouse = before ? db : new DatabaseSync(":memory:");
const deliver = api.delivery(warehouse);
function create(id: string, cycle: number) {
  deliver(id, cycle);
  const order = Number(warehouse.prepare("SELECT last_insert_rowid() AS n").get()!.n);
  return { order, id };
}
const events = [create("A", 1), create("B", 1), create("A", 2)];

function show(label: string, read: () => { id: string, n: number }[], expected: string) {
  let sql = 0;
  const restore = DatabaseSync.prototype.prepare;
  DatabaseSync.prototype.prepare = function (query: string) {
    sql++;
    return restore.call(this, query);
  };
  try {
    const result = read().map(row => row.id + "=" + row.n).join(" ");
    console.log(label, "sql=" + sql, result);
    assert.equal(result, expected);
  } finally {
    DatabaseSync.prototype.prepare = restore;
  }
}

const current = "A=2 B=1 C=0";
if (before) {
  show("join", () => support.joined(db), current);
  const isolated = new DatabaseSync(":memory:");
  openStore(isolated);
  assert.throws(() => support.joined(isolated), (e: Error) => {
    console.log(e.message);
    return e.message === "no such table: deliveries";
  });
  isolated.close();
} else {
  db.exec("CREATE TABLE order_copy (order_id INTEGER PRIMARY KEY, sub_id TEXT NOT NULL)");
  const [first, second, late] = events;
  support.project(db, first);
  support.project(db, second);
  const individual = process.argv.includes("--individual");
  let calls = 0;
  show("api t=0", () => {
    const page = support.compose(db, ids => api.counts(warehouse, ids), individual);
    calls = page.calls;
    return page.rows;
  }, current);
  console.log("Delivery calls=" + calls);
  assert.equal(calls, 1, "Vượt một lần gọi kho cho một trang");
  for (const t of [0, 29, 30]) {
    if (t === 30) support.project(db, late);
    show("view t=" + t, () => support.view(db), t < 30 ? "A=1 B=1 C=0" : current);
  }
  support.project(db, late);
  show("replay", () => support.view(db), current);
  warehouse.close();
}
db.close();
