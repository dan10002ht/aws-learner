import assert from "node:assert/strict";
import { test } from "node:test";
import { Money } from "../s3-domain/src/domain/money.ts";
import { measure, s3 } from "./compare.ts";

test("600 cặp một túi", () => {
  assert.deepEqual(measure("s2"), { pairs: 600, mismatch: 221, wrong: 234 });
  assert.deepEqual(measure("s3"), { pairs: 600, mismatch: 0, wrong: 0 });
});

test("hai túi tính chung", () => {
  assert.deepEqual(s3(1890, 2, 25), { customer: "28.35", admin: 28.35, gateway: 2835 });
});

test("cùng giá trị, khác đối tượng", () => {
  const price = new Money(1890);
  const sale = price.total(1, 25);
  const saved = new Money(1418);
  assert.notEqual(sale, saved);
  assert.equal(sale.cents, saved.cents);
  assert.equal(price.cents, 1890);
  assert.ok(Object.isFrozen(price));
});

test("đầu vào và kết quả ngoài miền", () => {
  assert.throws(() => new Money(-1), /bad amount/);
  assert.throws(() => new Money(10).total(1.5, 0), /bad quantity/);
  assert.throws(() => new Money(10).total(1, 101), /bad discount/);
  assert.throws(() => new Money(Number.MAX_SAFE_INTEGER).total(2, 0), /bad amount/);
});
