import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, sep } from "node:path";

const owns = new Map([["visits", "schedule"], ["tickets", "workshop"], ["stock", "workshop"]]);
const allowed = new Map([
  ["root", ["schedule", "workshop", "reminders"]],
  ["reminders", ["schedule"]],
  ["schedule", []],
  ["workshop", []],
]);

function owner(file: string) {
  const [root, folder, name] = file.split(sep);
  return root === "src" ? (name ? folder : "root") : "outside";
}

for (const name of readdirSync("src", { recursive: true, encoding: "utf8" }).sort()) {
  if (!/\.[cm]?[jt]s$/.test(name)) continue;
  const file = join("src", name);
  const here = owner(file);
  const source = readFileSync(file, "utf8");
  const fail = (message: string) => {
    console.error(file + ": " + message);
    process.exitCode = 1;
  };
  if (!allowed.has(here)) fail("module chưa khai báo");
  for (const [, path] of source.matchAll(/\b(?:from|import\s*\(?|require\s*\()\s*["'`]([^"'`]+)["'`]/g)) {
    if (name.endsWith("rules.ts")) fail("luật phải độc lập " + path);
    if (path.startsWith("node:")) {
      if (here === "reminders" || (here !== "root" && path !== "node:sqlite")) fail("sai tầng " + path);
      continue;
    }
    const target = join(dirname(file), path);
    const there = owner(target);
    if (here === there) continue;
    if (target !== join("src", there, "api.ts")) fail("import nội bộ " + path);
    else if (!allowed.get(here)?.includes(there)) fail("sai chiều " + path);
  }
  for (const [, , sql] of source.matchAll(/(["'`])([\s\S]*?)\1/g)) {
    if (!/^\s*(SELECT|WITH|INSERT|REPLACE|UPDATE|DELETE|CREATE|DROP|ALTER)\b/i.test(sql)) continue;
    const words = new Set(sql.toLowerCase().match(/\w+/g));
    for (const [table, module] of owns) {
      if (words.has(table) && module !== here) fail("bảng " + table + " thuộc " + module);
    }
  }
}
if (!process.exitCode) console.log("Đúng chiều import và chủ bảng trong SQL tĩnh.");
