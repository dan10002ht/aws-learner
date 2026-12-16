import assert from "node:assert/strict";

const stage = process.argv[2];
assert(stage === "truoc" || stage === "sau");
const { submit, quick, summary } = await import(`./${stage}/ui/controller.ts`);
assert.deepEqual(summary(1), { status: "active", total: 2 });
assert.equal(submit(1), 200);
assert.deepEqual(summary(1), { status: "paused", total: 2 });
assert.equal(submit(1), 409);
const reply = quick(2);
console.log(stage, "quick(2)", reply);
assert.equal(reply, stage === "truoc" ? 200 : 409);
console.log("5 PASS");
