import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const specifier = /\b(?:from|import\s*\(?|require\s*\()\s*["'`]([^"'`]+)["'`]/g;
for (const name of readdirSync("src/app", { recursive: true, encoding: "utf8" })) {
  if (!/\.[cm]?[jt]s$/.test(name)) continue;
  const file = join("src/app", name);
  const source = readFileSync(file, "utf8");
  for (const match of source.matchAll(specifier)) {
    const target = match[1];
    if (/^(?:node:)?(?:http|sqlite)$|(?:^|\/)adapters(?:\/|$)/.test(target)) {
      console.error(`${file} không được phụ thuộc vào ${target}`);
      process.exitCode = 1;
    }
  }
}
