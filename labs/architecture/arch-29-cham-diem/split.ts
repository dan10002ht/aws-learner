import { spawnSync } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { delivery } from "../s4-modular/src/delivery/api.ts";

if (process.argv[2] === "worker") {
  const db = new DatabaseSync(process.argv[3]);
  try {
    delivery(db)("S7", 2);
  } catch (error) {
    console.error((error as Error).message);
    process.exitCode = 1;
  } finally {
    db.close();
  }
} else {
  const dir = mkdtempSync(join(tmpdir(), "arch29-"));
  const file = join(dir, "shared.db");
  const db = new DatabaseSync(file);
  function count() {
    return db.prepare("SELECT COUNT(*) AS n FROM deliveries").get()!.n;
  }
  function request() {
    return spawnSync(process.execPath, ["--no-warnings", process.argv[1], "worker", file], { encoding: "utf8" });
  }
  try {
    delivery(db)("S7", 1);
    console.log("local", count());
    if (process.argv.includes("--break")) db.exec("ALTER TABLE deliveries RENAME COLUMN status TO state");
    const result = request();
    console.log("worker", result.status, result.stderr.trim() || "ok", "rows", count());
    assert.equal(result.status, 0);
    assert.equal(count(), 2);
  } finally {
    db.close();
    rmSync(dir, { recursive: true });
  }
}
