import test from "node:test";
import assert from "node:assert/strict";
import { A, B, Timeout } from "./gates.ts";
import { adaptA, adaptB, retry } from "./sau/charge.ts";
import { execFileSync } from "node:child_process";

test("cùng kết quả với thẻ bị từ chối và khoản 5 cent", async () => {
  const a = new A(), b = new B();
  for (const charge of [adaptA(a), adaptB(b)]) {
    assert.equal(await charge("bad", 5), "declined");
    assert.equal(await charge("good", 5), "paid");
  }
  assert.deepEqual(a.charges, [5]);
  assert.deepEqual(b.charges, ["0.05"]);
});

test("chỉ thử thêm một lần", async () => {
  let calls = 0;
  const charge = retry(async () => { calls++; throw new Timeout(); });
  await assert.rejects(charge("good", 5), Timeout);
  assert.equal(calls, 2);
});

test("hết hạn chờ thì giữ kết quả chưa rõ và chỉ có một khoản", () => {
  const out = execFileSync(process.execPath, ["sau/chay.ts"], { encoding: "utf8" });
  assert.match(out, /unknown\ncharges \[1890\]\n$/);
});
