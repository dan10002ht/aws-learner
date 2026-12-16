import assert from "node:assert/strict";
import { read, save, type Plan } from "./db.ts";

const stage = process.argv[2];
assert(stage === "truoc" || stage === "sau");
const base: Plan = {
  status: "active", locked: false, charging: false, shipping: false,
  cycles: ["paid", "skipped", "failed", "cancelled", "scheduled", "scheduled"],
};
const cases: [Partial<Plan>, string, string][] = [
  [{}, "move", "ok"],
  [{ status: "paused" }, "move", "ok"],
  [{ status: "past_due" }, "move", "ok"],
  [{ status: "cancelled" }, " ", "already"],
  [{}, " ", "reason"],
  [{ locked: true }, "move", "commitment"],
  [{ charging: true }, "move", "charging"],
  [{ shipping: true }, "move", stage === "sau" ? "shipping" : "ok"],
  [{ charging: true, shipping: true }, "move", "charging"],
];

for (const name of ["script", "model"]) {
  const { cancel } = await import(`./${stage}/${name}.ts`);
  for (const [fields, reason, expected] of cases) {
    const input = { ...base, ...fields };
    save(input);
    assert.equal(cancel(reason), expected);
    assert.deepEqual(read(), expected === "ok" ? {
      ...input, status: "cancelled",
      cycles: ["paid", "skipped", "failed", "cancelled", "cancelled", "cancelled"],
    } : input);
  }
  console.log(stage, name, cases.length, "PASS");
  save({ ...base, shipping: true });
  const job = () => cancel("move");
  console.log("job", job(), read().status);
}
