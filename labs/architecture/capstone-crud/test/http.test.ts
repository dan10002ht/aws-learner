import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { once } from "node:events";
import { server } from "../src/http.ts";

const visit = { customer: "AN", plate: "X1", mechanic: "M1", slot: 9 };

async function client(t: TestContext) {
  const db = new DatabaseSync(":memory:");
  const app = server(db).listen(0, "127.0.0.1");
  await once(app, "listening");
  t.after(() => {
    app.close();
    db.close();
  });
  const address = app.address();
  assert.ok(address && typeof address !== "string");
  return async (method: string, path: string, status: number, data?: object) => {
    const res = await fetch(`http://127.0.0.1:${address.port}${path}`, {
      method, body: JSON.stringify(data),
    });
    assert.equal(res.status, status, method + " " + path);
    return await res.json();
  };
}

async function ticket(t: TestContext) {
  const call = await client(t);
  assert.deepEqual(await call("POST", "/tickets", 201, { plate: "X1" }), { id: 1 });
  await call("PUT", "/tickets/1", 200, { qty: 2 });
  return call;
}

test("khác thợ hoặc khác giờ vẫn nhận, huỷ thì đặt lại được", async t => {
  const call = await client(t);
  await call("POST", "/visits", 201, visit);
  await call("POST", "/visits", 201, { ...visit, mechanic: "M2" });
  await call("POST", "/visits", 201, { ...visit, slot: 10 });
  await call("POST", "/visits/1/cancel", 200);
  await call("POST", "/visits", 201, visit);
  assert.equal((await call("GET", "/visits", 200)).length, 3);
});

test("thiếu hàng và số âm đều giữ nguyên kho lẫn phiếu", async t => {
  const call = await ticket(t);
  await call("POST", "/tickets", 201, { plate: "X2" });
  await call("PUT", "/tickets/2", 409, { qty: 9 });
  await call("PUT", "/tickets/2", 400, { qty: -1 });
  assert.equal((await call("GET", "/tickets/2", 200)).qty, 0);
  assert.deepEqual(await call("GET", "/stock", 200), { leftover: 8 });
});

test("L1 cùng thợ cùng giờ", async t => {
  const call = await client(t);
  await call("POST", "/visits", 201, visit);
  await call("POST", "/visits", 201, { ...visit, customer: "BA", plate: "X2" });
  assert.deepEqual(await call("GET", "/visits", 200), [{ id: 1, ...visit }, { id: 2, ...visit, customer: "BA", plate: "X2" }]);
});

test("L2 danh sách nhắc sau khi huỷ", async t => {
  const call = await client(t);
  await call("POST", "/visits", 201, visit);
  await call("POST", "/visits", 201, { ...visit, slot: 10 });
  await call("POST", "/visits/1/cancel", 200);
  assert.deepEqual(await call("POST", "/reminders", 200), [
    { id: 1, customer: "AN", slot: 9 },
    { id: 2, customer: "AN", slot: 10 },
  ]);
});

test("L3 lưu lại 2 rồi tăng lên 3 và giảm về 1", async t => {
  const call = await ticket(t);
  for (const [qty, leftover] of [[2, 6], [3, 3], [1, 2]]) {
    await call("PUT", "/tickets/1", 200, { qty });
    assert.deepEqual(await call("GET", "/stock", 200), { leftover });
    assert.equal((await call("GET", "/tickets/1", 200)).qty, qty);
  }
});

test("L4 giá báo, tiền thu và biên nhận", async t => {
  const call = await ticket(t);
  assert.equal((await call("GET", "/tickets/1", 200)).total, 110000);
  assert.deepEqual(await call("POST", "/tickets/1/pay", 200), { paid: 100000 });
  await call("POST", "/tickets/1/pay", 409);
  assert.equal((await call("GET", "/tickets/1", 200)).paid, 100000);
});

test("L5 lưu số lượng sau khi thu", async t => {
  const call = await ticket(t);
  const { paid } = await call("POST", "/tickets/1/pay", 200);
  await call("PUT", "/tickets/1", 200, { qty: 1 });
  assert.deepEqual(await call("GET", "/stock", 200), { leftover: 7 });
  assert.deepEqual(await call("GET", "/tickets/1", 200), { plate: "X1", qty: 1, paid, total: 80000 });
});
