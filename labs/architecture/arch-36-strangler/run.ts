import { cpSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const stages = ["before", "drift", "shadow", "0", "25", "100", "final"];
const stage = process.argv[2];
if (stage !== "all" && !stages.includes(stage)) throw new Error(stages.join(" | "));

function run(mode: string) {
  const root = mkdtempSync(join(tmpdir(), "delivery-"));
  const cwd = join(root, "s4-modular");
  const dir = join(cwd, "src/delivery");
  const api = join(dir, "api.ts");
  function node(args: string[], trace = false) {
    const result = spawnSync(process.execPath, args, {
      cwd, encoding: "utf8", env: { ...process.env, DB_FILE: ":memory:", STAGE: mode, TRACE: trace ? "1" : "0" },
    });
    if (result.status !== 0) {
      console.error(result.stdout, result.stderr);
      throw new Error(mode + " thất bại");
    }
    if (trace && result.stderr) process.stderr.write(result.stderr);
    return result.stdout;
  }
  try {
    for (const name of ["s3-domain", "s4-modular"]) {
      cpSync(join(import.meta.dirname, "..", name), join(root, name), { recursive: true });
    }
    cpSync("probe.ts", join(cwd, "probe.ts"));
    if (mode === "final") {
      cpSync("next.ts", api);
    } else if (mode !== "before") {
      renameSync(api, join(dir, "legacy.ts"));
      cpSync("router.ts", api);
      const source = readFileSync("next.ts", "utf8");
      writeFileSync(join(dir, "next.ts"), mode === "drift" ? source.replace('"preparing"', '"queued"') : source);
    }
    const output = node(["probe.ts"], true);
    const modern = output.match(/^mới /gm)?.length ?? 0;
    const legacy = output.match(/^cũ /gm)?.length ?? 0;
    console.log(mode, output.trim().split("\n").at(-1), ...(modern + legacy ? ["mới", modern, "cũ", legacy] : []));
    node(["check-boundaries.ts"]);
    const tests = node(["--test", "--test-reporter=tap", "test/behavior.test.ts"]);
    console.log(mode, tests.match(/^# pass .+$/m)?.[0], tests.match(/^# fail .+$/m)?.[0]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

for (const mode of stage === "all" ? stages : [stage]) run(mode);
