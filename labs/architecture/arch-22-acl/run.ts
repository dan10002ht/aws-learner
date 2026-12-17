import type { Outcome } from "./sau/billing.ts";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { intent } from "./provider.ts";
import type { Intent } from "./provider.ts";

const mode = process.argv[2];
assert(mode === "truoc" || mode === "sau");
const root = mkdtempSync(join(tmpdir(), "arch22-"));
try {
  const dir = join(root, mode);
  cpSync(mode, dir, { recursive: true });
  for (const file of ["package.json", "provider.ts"]) cpSync(file, join(root, file));
  for (const updated of [false, true]) {
    const edited: string[] = [];
    if (updated) {
      for (const file of readdirSync(dir).sort()) {
        const path = join(dir, file);
        const old = readFileSync(path, "utf8");
        const next = old.replaceAll('i.state === "captured"', '["captured", "posted"].includes(i.state)');
        if (old !== next) {
          writeFileSync(path, next);
          edited.push(file);
        }
      }
      console.log(`sửa ${edited.length} file: ${edited.join(", ")}`);
    }
    const load = (name: string) => import(pathToFileURL(join(dir, name + ".ts")).href + "?v=" + updated);
    const { count } = await load(mode === "truoc" ? "count" : "billing");
    const { screen } = await load(mode === "truoc" ? "screen" : "billing");
    const translate: (i: Intent, due: number, alert: (msg: string) => void) => Intent | Outcome = mode === "sau" ? (await load("acl")).translate : (i: Intent) => i;
    function check(i: Intent, expected: number, show = false): Intent | Outcome {
      const alerts: string[] = [];
      const result = translate(i, 1890, (msg: string) => alerts.push(msg));
      const failures = count(result, 2);
      if (show) console.log(`${i.state} | ${screen(result)} | lỗi 2 -> ${failures} | báo ${alerts.join(",") || "-"}`);
      assert.equal(failures, expected);
      if (mode === "sau") assert.equal(alerts.length, result === "unknown" ? 1 : 0);
      if (expected === 0) assert.equal(screen(result), "Đã thu");
      return result;
    }
    check(intent("posted"), updated ? 0 : mode === "sau" ? 2 : 3, true);
    check(intent("captured"), 0);
    check(intent("declined"), 3);
    check(intent("authorized"), 2);
    check(intent("processing"), 2);
    if (mode === "sau") {
      assert.equal(check(intent("captured", "18.09"), 2), "unknown");
      assert.equal(check(intent("captured", "18.90", true), 2), "unknown");
      assert.equal(check(intent("other"), 2), "unknown");
    }
  }
} finally {
  rmSync(root, { recursive: true, force: true });
}
