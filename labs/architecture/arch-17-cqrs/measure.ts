import assert from "node:assert/strict";
import { cpus, platform, arch } from "node:os";
import { fixture } from "./fixture.ts";

const { db, add, truoc, sau } = fixture();
const mode = process.argv[2];
assert.ok(mode === "truoc" || mode === "sau");
const listSubscriptions = mode === "truoc" ? truoc : sau;
const samples = 100;

async function countQueries() {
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
  try {
    await listSubscriptions();
    return queries;
  } finally {
    db.prepare = prepare;
  }
}

console.log(process.version, platform(), arch(), cpus()[0]?.model);
console.log("N p50_ms p95_ms queries");
let created = 0;
for (const size of [10, 100, 1000]) {
  while (created < size) {
    await add();
    created++;
  }
  const durations: number[] = [];
  for (let i = -10; i < samples; i++) {
    const start = performance.now();
    const rows = await listSubscriptions();
    const elapsed = performance.now() - start;
    assert.equal(rows.length, size);
    if (i >= 0) durations.push(elapsed);
  }
  durations.sort((a, b) => a - b);
  const percentile = (p: number) => durations[Math.ceil(samples * p) - 1].toFixed(3);
  const queries = await countQueries();
  assert.equal(queries, mode === "truoc" ? 1 + 2 * size : 1);
  console.log(size, percentile(0.5), percentile(0.95), queries);
  assert.deepEqual(sau(), truoc());
  assert.equal(JSON.stringify(sau()), JSON.stringify(truoc()));
}
db.close();
