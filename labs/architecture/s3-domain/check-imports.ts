import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const specifier = /\b(?:from|import\s*\(?|require\s*\()\s*["'`]([^"'`]+)["'`]/g;
for (const root of ["src/app", "src/domain"]) check(root);

function check(root: string) {
  for (const name of readdirSync(root, { recursive: true, encoding: "utf8" })) {
    if (!/\.[cm]?[jt]s$/.test(name)) continue;
    const file = join(root, name);
    const source = readFileSync(file, "utf8");
    for (const match of source.matchAll(specifier)) {
      const target = match[1];
      if ((root === "src/domain" && target.includes("/app/")) || /^(?:node:)?(?:http|sqlite)$|(?:^|\/)adapters(?:\/|$)/.test(target)) {
        console.error(`${file} không được phụ thuộc vào ${target}`);
        process.exitCode = 1;
      }
    }
  }
}
