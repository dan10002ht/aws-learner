import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { appendFileSync, copyFileSync, cpSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const root = mkdtempSync(join(tmpdir(), "arch30-"));
const cwd = join(root, "s4-modular");
function run(file: string, status = 0) {
  const result = spawnSync(process.execPath, ["--no-warnings", file, ...process.argv.slice(2)], { cwd, encoding: "utf8" });
  process.stdout.write(result.stdout);
  process.stderr.write(result.stderr);
  assert.equal(result.status, status);
  if (status === 1) assert.match(result.stderr, /bảng deliveries thuộc delivery/);
}

try {
  cpSync("../s4-modular", cwd, { recursive: true });
  copyFileSync("demo.ts", join(cwd, "demo.ts"));
  const query = join(cwd, "src/subscriptions/support.ts");
  copyFileSync("join.ts", query);
  run("demo.ts");
  run("check-boundaries.ts", 1);
  if (!process.argv.includes("--before")) {
    copyFileSync("support.ts", query);
    appendFileSync(join(cwd, "src/delivery/api.ts"), "\n" + readFileSync("counts.ts", "utf8"));
    run("check-boundaries.ts");
    run("demo.ts");
  }
} finally {
  rmSync(root, { recursive: true });
}
