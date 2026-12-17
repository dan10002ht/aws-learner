import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";

const cwd = "../s4-modular";
const graph = execFileSync(process.execPath, ["check-boundaries.ts"], { cwd, encoding: "utf8" });
const edges = graph.trim().split("\n").flatMap(line => {
  const [from, targets] = line.split(" -> ");
  return targets === "-" ? [] : targets.split(", ").map(to => ({ from, to }));
});
const modules = ["subscriptions", "billing", "delivery"];
const tables = new Map<string, Set<string>>();
const calls = new Map<string, number>();
for (const owner of modules) {
  const root = cwd + "/src/" + owner;
  const files = readdirSync(root, { recursive: true, encoding: "utf8" });
  const code = files.filter(f => f.endsWith(".ts")).map(f => readFileSync(root + "/" + f, "utf8")).join("\n");
  for (const [, name] of code.matchAll(/\b(?:FROM|JOIN|INTO|UPDATE|TABLE IF NOT EXISTS)\s+(\w+)/g)) {
    if (!tables.has(name)) tables.set(name, new Set());
    tables.get(name)!.add(owner);
  }
  if (owner === "subscriptions") {
    calls.set("billing", [...code.matchAll(/await collect\(/g)].length);
    calls.set("delivery", [...code.matchAll(/\) deliver\(/g)].length);
  }
}
assert.deepEqual([...tables.keys()].sort(), ["cycles", "deliveries", "paid_keys", "plans", "subscriptions"]);
assert.equal(edges.length, 2);
assert.equal(calls.get("delivery"), 1);
assert.equal(calls.get("billing"), 1);
console.log("module in out waitIn waitOut shared changes score");
for (const [i, name] of modules.entries()) {
  const incoming = edges.filter(e => e.to === name);
  const outgoing = edges.filter(e => e.from === name);
  const waitIn = calls.get(name) ?? 0;
  const waitOut = outgoing.reduce((n, e) => n + (calls.get(e.to) ?? 0), 0);
  const shared = [...tables.values()].filter(owners => owners.has(name) && owners.size > 1).length;
  const changes = [2, 1, 8][i];
  const release = Number(changes >= 4);
  const team = Number(name === "delivery");
  const isolation = Number(name === "delivery");
  const score = 3 * release + 2 * team + isolation - 2 * (waitIn + waitOut)
    - 3 * shared - 2 - (incoming.length + outgoing.length);
  console.log(name, incoming.length, outgoing.length, waitIn, waitOut, shared, changes, score);
}
