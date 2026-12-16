import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const root = process.argv[2];
const layers = [
  /^(ui\/|server\.ts$|routes\/)/,
  /^(service\/|jobs\/|pricing\.ts$|status\.ts$)/,
  /^(data\/|db\.ts$|mailer\.ts$|gateway\.ts$)/,
];
const allowed = [ [0, 1], [1, 2], [2] ];
const level = (file: string) => layers.findIndex(pattern => pattern.test(file));
const files = readdirSync(root, { recursive: true, encoding: "utf8" })
  .filter(file => file.endsWith(".ts")).sort();
let edges = 0;
let errors = 0;
for (const file of files) {
  const from = level(file);
  if (from < 0) throw Error(`Unmapped: ${file}`);
  const code = readFileSync(join(root, file), "utf8");
  for (const match of code.matchAll(/^import\s+(?:[^;'"\n]+?\s+from\s+)?["'](\.[^"']+)["']/gm)) {
    const target = join(dirname(file), match[1]);
    const to = level(target);
    if (to < 0 || !files.includes(target)) throw Error(`Unknown: ${target}`);
    edges++;
    if (allowed[from].includes(to)) continue;
    errors++;
    console.log(to < from ? "UP" : "SKIP", file, "->", target);
  }
}
console.log("files", files.length, "imports", edges, "violations", errors);
if (errors) process.exitCode = 1;
