import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const mode = process.argv[2];
assert(mode === "chung" || mode === "tach");
const read = (path: string) => readFileSync(path, "utf8");
const load = (dir: string, name: string) => import(pathToFileURL(join(dir, name + ".ts")).href);

for (const change of ["gốc", "thu", "giao"]) {
  const root = mkdtempSync(join(tmpdir(), "arch21-"));
  try {
    const dir = join(root, mode);
    cpSync(mode, dir, { recursive: true });
    for (const file of ["package.json", "paid.ts"]) cpSync(file, join(root, file));
    const edited: string[] = [];
    for (const file of readdirSync(dir).sort()) {
      const path = join(dir, file);
      const old = read(path);
      const next = change === "thu" ? old
        .replace("cents: number;", "cents: number; credit: number;")
        .replace("cents: 1890,", "cents: 1890, credit: 90,")
        .replace("received !== s.cents", "received + s.credit !== s.cents")
        .replace("2, 1890)", "2, 1800)").replace("2, 1800), null", "2, 1799), null")
        : change === "giao" ? old
        .replace("bags: number;", "bags: number; zone: string;")
        .replace("bags: 2,", 'bags: 2, zone: "B",')
        .replace("${s.address}", "${s.zone} / ${s.address}")
        .replace('"12 Lê Lợi /', '"B / 12 Lê Lợi /') : old;
      if (old !== next) {
        writeFileSync(path, next);
        edited.push(file);
      }
    }
    const counts = [];
    let other = 0;
    for (const side of ["thu", "giao"]) {
      const { sample, tests } = await load(dir, side + "-test");
      const model: string = mode === "chung" ? "model" : side;
      const fields: string[] = [...read(join(dir, model + ".ts")).matchAll(/(\w+): /g)].map(m => m[1]);
      assert.deepEqual(Object.keys(sample).sort(), fields.sort());
      counts.push(fields.length);
      if (change === "gốc" || edited.some(f => f === model + ".ts" || f.startsWith(side + "-"))) {
        for (const test of tests) test();
        if (change !== "gốc" && side !== change) other += tests.length;
      }
    }
    console.log(`${change} | trường Thu/Giao ${counts.join("/")} | file ${edited.length} | test bên kia ${other}`);
    if (edited.length) console.log(edited.join(", "));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
