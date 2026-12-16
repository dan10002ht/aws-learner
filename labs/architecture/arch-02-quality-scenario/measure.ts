import assert from "node:assert/strict";
import { cpus, platform, arch } from "node:os";

process.env.DB_FILE = ":memory:";
const { db } = await import("../s0-crud/src/db.ts");
const { createSubscription } = await import("../s0-crud/src/routes/subscriptions.ts");
const { listSubscriptions } = await import("../s0-crud/src/routes/admin.ts");

const sizes = process.argv.includes("--small") ? [10] : [10, 100, 1000];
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

async function measure(size: number) {
  const durations: number[] = [];
  for (let i = -10; i < samples; i++) {
    const start = performance.now();
    const result = await listSubscriptions();
    const elapsed = performance.now() - start;
    assert.equal(result.status, 200);
    assert.ok(Array.isArray(result.body) && result.body.length === size);
    if (i >= 0) durations.push(elapsed);
  }
  durations.sort((a, b) => a - b);
  const percentile = (p: number) => durations[Math.ceil(samples * p) - 1].toFixed(3);
  const queries = await countQueries();
  assert.equal(queries, 1 + 2 * size);
  console.log(size, percentile(0.5), percentile(0.95), queries);
}

console.log(process.version, platform(), arch(), cpus()[0]?.model);
console.log("N p50_ms p95_ms queries");
let created = 0;
for (const size of sizes) {
  while (created < size) {
    const result = await createSubscription({
      email: `an${created}@example.com`, planId: "weekly", quantity: 1,
      cardToken: "card_ok", startDate: "2031-01-06",
    });
    assert.equal(result.status, 201);
    created++;
  }
  await measure(size);
}
db.close();
