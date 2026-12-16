import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const shared = process.argv.includes("--shared");
const cwd = execFileSync("mktemp", ["-d", join(tmpdir(), "arch03.XXXXXXXX")], { encoding: "utf8" }).trim();
const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")));
function git(...args: string[]) {
  execFileSync("git", args, { cwd, env: { ...env, GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1" } });
}
function put(file: string, source: string) {
  writeFileSync(join(cwd, file), source + "\n");
}
function commit(date: string, message: string) {
  env.GIT_AUTHOR_DATE = env.GIT_COMMITTER_DATE = date + "T10:00:00Z";
  git("add", ".");
  git("commit", "-qm", message);
}
function discount(percent: number) {
  const source = `import { cents } from "./plan.ts";
export function total(quantity: number) {
  return Math.round(cents * quantity * (100 - ${percent}) / 100);
}`;
  if (shared) put("pricing.ts", source);
  const head = shared ? 'import { total } from "./pricing.ts";' : source;
  put("preview.ts", head + '\nexport const preview = (quantity: number) => (total(quantity) / 100).toFixed(2);');
  put("charge.ts", head + '\nexport const charge = (quantity: number) => total(quantity);');
}
function label(prefix: string) {
  put("label.ts", `export const label = (n: number) => "${prefix}" + n;`);
  put("label.test.ts", `import { label } from "./label.ts";
import assert from "node:assert/strict";
assert.equal(label(2), "${prefix}2");`);
}

git("init", "-q", "-b", "main");
git("config", "--local", "user.name", "Coffee Lab");
git("config", "--local", "user.email", "lab@example.invalid");
put("package.json", '{"type":"module"}');
put("plan.ts", "export const cents = 1800;");
put("calendar.ts", "export const intervalDays = 30;");
discount(0);
label("Box ");
commit("2026-01-01", "Start monthly coffee deliveries");
discount(5);
commit("2026-01-04", "Offer 5% off the subscription");
label("Coffee ");
commit("2026-01-11", "Identify coffee on the parcel");
put("calendar.ts", "export const intervalDays = 14;");
commit("2026-01-16", "Deliver every two weeks");
discount(10);
commit("2026-01-22", "Raise the winter discount to 10%");
put("plan.ts", "export const cents = 1890;");
commit("2026-02-02", "Set the bag price to 18.90");
discount(20);
commit("2026-02-09", "Run the 20% holiday promotion");
label("Coffee #");
commit("2026-02-15", "Mark the parcel sequence with #");
discount(0);
commit("2026-02-23", "End the holiday promotion");
put("calendar.ts", "export const intervalDays = 7;");
commit("2026-03-05", "Start weekly deliveries");
label("Weekly coffee #");
commit("2026-03-12", "Print the weekly plan on parcels");
discount(25);
commit("2026-03-27", "Apply the 25% spring discount");
if (process.argv.includes("--format")) {
  for (const file of readdirSync(cwd).filter(name => name.endsWith(".ts"))) {
    put(file, readFileSync(join(cwd, file), "utf8").trimEnd().replaceAll(" = ", "=").replaceAll(" }", "}"));
  }
  commit("2026-03-30", "Format TypeScript files");
}
console.log(cwd);
