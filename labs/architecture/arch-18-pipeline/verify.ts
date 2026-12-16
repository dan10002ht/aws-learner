import assert from "node:assert/strict";
import { original } from "./truoc.ts";
import { quote, type Discount } from "./core.ts";
import { registry, order } from "./campaign.ts";

const five = ["member", "coupon", "pickup", "refill", "points"];
for (let mask = 0; mask < 32; mask++) {
  const selected = five.filter((_, i) => mask & (1 << i));
  for (const cents of [2000, 2009]) {
    assert.equal((await quote(cents, selected, registry)).cents, original(cents, selected));
  }
}
console.log("Khớp 64 phép so với bản trước.");
for (const name of ["member", "coupon"]) {
  console.log(name, (await quote(2000, [name], registry)).cents);
}
const actual = await quote(2000, order, registry);
const six = process.argv.includes("--six");
console.log("Theo thứ tự đã chọn", actual.cents);
assert.equal(actual.cents, six ? 1200 : 1325);
assert.deepEqual(actual.lines.map((line) => line.name), six ? [...five, "festival"] : five);
assert.equal((await quote(0, [], registry)).cents, 0);
assert.equal((await quote(300, ["coupon"], registry)).cents, 0);
assert.equal((await quote(2009, ["member"], registry)).cents, 1809);
await assert.rejects(quote(-1, [], registry), /Giá gốc/);
await assert.rejects(quote(100, [], registry, 0), /Hạn chờ/);
await assert.rejects(quote(2000, ["missing"], registry), /Không có/);
await assert.rejects(quote(2000, ["coupon", "coupon"], registry), /Trùng/);

async function rejectBad(apply: Discount, reason: RegExp) {
  let ran = false;
  const bad = new Map<string, Discount>([["bad", apply], ["next", (cents) => { ran = true; return cents; }]]);
  await assert.rejects(quote(100, ["bad", "next"], bad, 50), reason);
  assert.equal(ran, false);
}

for (const value of [-1, 0.5, NaN, Infinity, 101]) {
  await rejectBad(() => value, /bad: không thể/);
}
await rejectBad(() => { throw new Error("Lỗi plugin"); }, /bad: không thể/);
await rejectBad(() => new Promise<number>(() => {}), /bad: quá hạn/);
console.log("Đã chặn kết quả sai, lỗi và quá hạn trước bước tiếp.");
await assert.rejects(quote(100, ["coupon"], registry), /coupon: không thể/);
