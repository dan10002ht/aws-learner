import assert from "node:assert/strict";

function cents(amount: number) {
  return Math.floor(amount * 100);
}

function convert(amount: number) {
  return scale(amount);
}

function scale(amount: number) {
  return truncate(multiply(amount));
}

function multiply(amount: number) {
  return amount * 100;
}

function truncate(value: number) {
  return Math.floor(value);
}

for (const amount of [18.9, 18.9 * 0.75]) {
  assert.equal(cents(amount), convert(amount));
  console.log(amount, cents(amount), convert(amount));
}
