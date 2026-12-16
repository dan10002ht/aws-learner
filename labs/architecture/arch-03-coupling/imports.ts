import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const cwd = process.argv[2];
if (!cwd) throw new Error("Cần đường dẫn repo tạm");
const files = readdirSync(cwd).filter(file => file.endsWith(".ts")).sort();
const outgoing = new Map<string, Set<string>>();
for (const file of files) {
  const code = readFileSync(join(cwd, file), "utf8");
  const targets = new Set<string>();
  for (const [, name] of code.matchAll(/^import .* from "\.\/([^"]+\.ts)"/gm)) {
    if (!files.includes(name)) throw new Error("Thiếu " + name);
    targets.add(name);
  }
  outgoing.set(file, targets);
}
console.log("file Ca Ce I");
for (const [file, targets] of outgoing) {
  const ca = [...outgoing.values()].filter(names => names.has(file)).length;
  const ce = targets.size;
  console.log(file, ca, ce, ca + ce ? (ce / (ca + ce)).toFixed(2) : "—");
}
