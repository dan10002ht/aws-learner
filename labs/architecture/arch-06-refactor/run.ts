import { copyFileSync, cpSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";

const steps = {
  "0": "../s0-crud/src/jobs/charge.ts",
  "1": "steps/01-read.ts.txt",
  "2": "steps/02-price.ts.txt",
  "3": "steps/03-paid.ts.txt",
  "4": "../s1-clean/src/jobs/charge.ts",
  broken: "steps/broken.ts.txt",
};
const requested = process.argv.slice(2);
const selected = requested.length ? requested : ["0", "1", "2", "3", "4"];
for (const key of selected) {
  if (!Object.hasOwn(steps, key)) throw new Error("Unknown step " + key);
  const root = mkdtempSync(join(tmpdir(), "arch06-"));
  const copy = (from: string, to: string) => copyFileSync(new URL(from, import.meta.url), join(root, to));
  try {
    for (const file of ["package.json", "src", "test"]) {
      cpSync(new URL("../s0-crud/" + file, import.meta.url), join(root, file), { recursive: true });
    }
    if (key !== "0") {
      for (const file of ["db.ts", "status.ts"]) copy("../s1-clean/src/" + file, "src/" + file);
      if (key !== "1") copy("../s1-clean/src/pricing.ts", "src/pricing.ts");
    }
    copy(steps[key as keyof typeof steps], "src/jobs/charge.ts");
    copy("characterization.ts.txt", "test/characterization.test.ts");
    for (const suite of ["app", "characterization"]) {
      const result = spawnSync(process.execPath, ["--test", "--test-reporter=tap", "test/" + suite + ".test.ts"], {
        cwd: root, encoding: "utf8", env: { ...process.env, DB_FILE: ":memory:" },
      });
      if (result.error) throw result.error;
      const summary = result.stdout.match(/^# (pass|fail) .+$/gm)?.join(" ");
      console.log(key, suite, summary);
      if (result.status !== 0 || !summary) {
        console.error(result.stdout, result.stderr);
        process.exitCode = 1;
      }
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
  if (process.exitCode) break;
}
