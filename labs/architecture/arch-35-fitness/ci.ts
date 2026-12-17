import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import assert from "node:assert/strict";
import { openStore } from "./s2/src/adapters/sqlite.ts";
import { administration } from "./s2/src/app/admin.ts";

const read = (file: string) => readFileSync(file, "utf8");
const current = new Set<string>();
const errors: string[] = [];
for (const project of ["s1", "s2"]) {
  const root = project + "/src";
  const graph = new Map<string, Set<string>>();
  for (const file of readdirSync(root, { recursive: true }).sort()) {
    if (!file.endsWith(".ts")) continue;
    const source = read(join(root, file));
    const imports = /^import\s+(?:[^;"']*?\s+from\s+)?["']([^"']+)["']/gm;
    for (const [, spec] of source.matchAll(imports)) {
      const target = spec.startsWith(".") ? join(dirname(file), spec) : spec;
      const business = project === "s1" ? /^(jobs|routes)\// : /^app\//;
      if (business.test(file) && /^(db\.ts$|adapters\/|node:sqlite$)/.test(target)) {
        current.add(`${project}/${file} -> ${target}`);
      }
      if (!spec.startsWith(".")) continue;
      const from = dirname(file), to = dirname(target);
      if (from === to || from === "." || to === ".") continue;
      if (!graph.has(from)) graph.set(from, new Set());
      graph.get(from)!.add(to);
    }
  }
  const done = new Set<string>();
  function visit(dir: string, stack: string[]) {
    const index = stack.indexOf(dir);
    if (index !== -1) {
      const cycle = [...stack.slice(index), dir].join(" -> ");
      errors.push(`${project} vòng ${cycle}. Để tách được thư mục, chuyển hợp đồng vào phía gọi.`);
      return;
    }
    if (done.has(dir)) return;
    for (const next of graph.get(dir) ?? []) visit(next, [...stack, dir]);
    done.add(dir);
  }
  for (const dir of graph.keys()) visit(dir, []);
}

const old = new Set<string>(JSON.parse(read("baseline.json")));
const approved = new Set<string>(JSON.parse(read(process.argv[2] ?? "approved.json")));
for (const edge of old) {
  if (!approved.has(edge)) errors.push(`Nới danh sách: ${edge}. Chỉ được xoá nợ.`);
  if (!current.has(edge)) errors.push(`Đã gỡ: ${edge}. Xoá khỏi baseline để tránh tái phạm.`);
}
for (const edge of current) {
  if (!old.has(edge)) errors.push(`Mới: ${edge}. Để thử nghiệp vụ trong bộ nhớ, truyền port thay vì import.`);
}

const { db, store } = openStore(":memory:");
const size = 10;
for (let i = 0; i < size; i++) {
  db.prepare("INSERT INTO subscriptions (id, plan_id, quantity, discount_percent) VALUES (?, 'weekly', 1, 0)").run(String(i));
}
let queries = 0;
const prepare = db.prepare;
db.prepare = function (sql) {
  const statement = prepare.call(db, sql);
  for (const method of ["all", "get"] as const) {
    const execute = statement[method];
    Object.defineProperty(statement, method, {
      value(...args: unknown[]) {
        queries++;
        return Reflect.apply(execute, statement, args);
      },
    });
  }
  return statement;
};
const rows = administration(store).listSubscriptions();
assert.equal(rows.length, size);
db.close();
const limit = 1 + 2 * size;
if (queries > limit) errors.push("Vượt ngân sách đọc danh sách. Gộp truy vấn trong vòng lặp để tránh tăng chi phí mỗi gói.");
console.log(`import=${current.size} cũ=${old.size} gói=${rows.length} đọc=${queries}/${limit}`);
for (const message of errors) console.log(message);
console.log(errors.length ? "FAIL" : "PASS");
process.exitCode = errors.length ? 1 : 0;
