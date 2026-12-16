import { readFileSync } from "node:fs";

function read(path: string) {
  return readFileSync(new URL(path, import.meta.url), "utf8");
}

const app = "../s2-hexagonal/src/app/";
const types = read(app + "types.ts").matchAll(/^export type (\w+) =/gm);
const states = read(app + "status.ts").matchAll(/^export const \w+ = "(\w+)";/gm);
const code = new Set([...types, ...states].map(match => match[1]));
if (!code.size) throw new Error("Không đọc được tên trong code");

const rows = read(process.argv[2] ?? "sau.md").split("\n").filter(line => line.startsWith("|")).slice(2);
const table = new Set(rows.map(row => {
  const cells = row.split("|").slice(1, -1).map(cell => cell.trim());
  if (cells.length !== 4 || cells.some(cell => !cell)) throw new Error(row);
  return cells[3];
}));

function missing(from: Set<string>, inSet: Set<string>) {
  return [...from].filter(name => !inSet.has(name)).join(", ") || "không";
}

console.log("Tên riêng biệt trong bảng / code:", table.size, "/", code.size);
console.log("Chỉ trong bảng:", missing(table, code));
console.log("Chỉ trong code:", missing(code, table));
