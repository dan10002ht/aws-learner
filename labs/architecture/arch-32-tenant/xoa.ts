import { mkdtempSync, rmSync, unlinkSync, existsSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { DatabaseSync } from "node:sqlite";
import assert from "node:assert/strict";
import { seed } from "./db.ts";

const dir = mkdtempSync(join(tmpdir(), "arch32-"));
const tables = ["cycles", "plans", "settings"];
function snapshot(db: DatabaseSync, tenant: string) {
  return tables.flatMap(table => db.prepare(`SELECT * FROM ${table} WHERE tenant = ? ORDER BY rowid`).all(tenant));
}
try {
  const pool = seed(join(dir, "pool.db"));
  const expected = snapshot(pool, "B");
  pool.exec("BEGIN");
  const deleted = tables.map(table => pool.prepare(`DELETE FROM ${table} WHERE tenant = ?`).run("A").changes);
  pool.exec("COMMIT");
  assert.deepEqual(snapshot(pool, "A"), []);
  assert.deepEqual(snapshot(pool, "B"), expected);
  pool.close();
  console.log("pool:", deleted.length, "DELETE,", deleted.join("+"), "dòng, B còn", expected.length);

  const a = join(dir, "A.db");
  const b = join(dir, "B.db");
  seed(a, ["A"]).close();
  seed(b, ["B"]).close();
  unlinkSync(a);
  assert.equal(existsSync(a), false);
  const remaining = new DatabaseSync(b, { readOnly: true });
  assert.deepEqual(snapshot(remaining, "B"), expected);
  remaining.close();
  console.log("silo: 1 unlink, B còn", expected.length);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
