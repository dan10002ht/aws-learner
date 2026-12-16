import { execFileSync } from "node:child_process";

const [, , cwd, skip] = process.argv;
if (!cwd) throw new Error("Cần đường dẫn repo tạm");
function git(...args: string[]) {
  return execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
}
const omit = skip && git("rev-parse", "--verify", "--end-of-options", skip + "^{commit}");
const log = git("log", "--no-merges", "--min-parents=1", "--format=@%H", "--name-only", "--", "*.ts");
const counts = new Map<string, number>();
let commits = 0;
for (const block of log.split("@").slice(1)) {
  const [hash, ...paths] = block.trim().split(/\n+/);
  if (hash === omit) continue;
  commits++;
  paths.sort();
  for (const [i, a] of paths.entries()) {
    for (const b of paths.slice(i + 1)) {
      const pair = a + " + " + b;
      counts.set(pair, (counts.get(pair) ?? 0) + 1);
    }
  }
}
console.log(`${commits} commits, ${counts.size} ${counts.size === 1 ? "pair" : "pairs"}`);
for (const [pair, count] of [...counts].sort((a, b) => b[1] - a[1])) {
  console.log(count, pair);
}
