import assert from "node:assert/strict";
import { chargeDueCycles, type Gateway } from "./after.ts";
import { sample } from "./sample.ts";

const cycles = sample();
const timeout: Gateway = async () => { throw new Error("timeout"); };
const sent: string[] = [];
await assert.rejects(chargeDueCycles(cycles, timeout, async (_, subject) => {
  sent.push(subject);
}), /timeout/);
assert.equal(cycles[0].failed_count, 0);
assert.equal(sent.length, 0);
console.log("timeout: lỗi tới bên gọi, 0 lần từ chối, 0 thư");
