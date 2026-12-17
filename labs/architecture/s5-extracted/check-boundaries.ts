import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

const tables = new Map([
  ["plans", "subscriptions"], ["subscriptions", "subscriptions"], ["cycles", "subscriptions"],
  ["paid_keys", "billing"], ["deliveries", "delivery"],
]);
const graph = new Map<string, Set<string>>();
for (const owner of tables.values()) graph.set(owner, new Set());

function fail(message: string) {
  console.error(message);
  process.exitCode = 1;
}

function ownerOf(file: string) {
  const [root, dir, name] = file.split("/");
  return root === "src" && name ? dir : "root";
}

for (const name of readdirSync("src", { recursive: true, encoding: "utf8" }).sort()) {
  if (!/\.[cm]?[jt]s$/.test(name)) continue;
  const file = join("src", name);
  const owner = ownerOf(file);
  if (owner !== "root" && !graph.has(owner)) fail(`${file}: module chưa khai báo`);
  const source = readFileSync(file, "utf8");
  for (const [, path] of source.matchAll(/\b(?:from|import\s*\(?|require\s*\()\s*["'`]([^"'`]+)["'`]/g)) {
    if (/\/(app|domain)\//.test(file) && (/^(?:node:)?(?:http|sqlite)$|\/adapters\//.test(path) ||
        (file.includes("/domain/") && path.includes("/app/")))) fail(`${file}: sai tầng ${path}`);
    if (path.startsWith("node:")) continue;
    const target = normalize(join(dirname(file), path));
    const other = ownerOf(target);
    if (owner === other) continue;
    if (!graph.has(other) || target !== `src/${other}/api.ts`) fail(`${file}: import nội bộ ${path}`);
    graph.get(owner)?.add(other);
  }

  // Lab dùng SQL tĩnh. Quét cả truy vấn con, tên có dấu nháy và JOIN nhiều bảng.
  for (const [, , literal] of source.matchAll(/(["'`])([\s\S]*?)\1/g)) {
    if (!/^\s*(?:SELECT|WITH|EXPLAIN|INSERT|REPLACE|UPDATE|DELETE|CREATE|DROP|ALTER|BEGIN|PRAGMA)\b/i.test(literal)) continue;
    const words = new Set(literal.toLowerCase().match(/\w+/g));
    for (const [table, responsible] of tables) {
      if (words.has(table) && owner !== responsible) fail(`${file}: bảng ${table} thuộc ${responsible}`);
    }
  }
}

const done = new Set<string>();
function visit(owner: string, path: string[]) {
  if (done.has(owner)) return;
  if (path.includes(owner)) return fail("Vòng phụ thuộc: " + [...path, owner].join(" -> "));
  for (const next of graph.get(owner) ?? []) visit(next, [...path, owner]);
  done.add(owner);
}

for (const owner of graph.keys()) visit(owner, []);
if (!process.exitCode) {
  for (const [owner, imports] of graph) console.log(owner + " -> " + ([...imports].sort().join(", ") || "-"));
}
