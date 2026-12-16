import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

for (const name of ["script", "model"]) {
  const lines = (dir: string) => readFileSync(`${dir}/${name}.ts`, "utf8").trimEnd().split("\n");
  const before = lines("truoc");
  const after = lines("sau");
  const added = after.filter(line => line.includes("plan.shipping"));
  assert.equal(added.length, 1);
  assert.deepEqual(after.filter(line => !added.includes(line)), before);
  console.log(name, before.length, "->", after.length, "+1 -0", added[0].trim());
}
