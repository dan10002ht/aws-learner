import assert from "node:assert/strict";
import { seed } from "./db.ts";
import { bind } from "./kho.ts";

type Store = ReturnType<typeof bind>;
const cases: Record<keyof Store, (store: Store, tenant: string, bags: number) => unknown> = {
  find: (store, tenant, bags) => {
    assert.equal(JSON.stringify(store.find(7)), JSON.stringify([{ tenant, id: 7, bags }]));
    assert.deepEqual(store.find(8), []);
  },
  resize: (store) => {
    assert.equal(store.resize(8, 4), 0);
    assert.equal(store.resize(7, 4), 1);
    return 4;
  },
};

for (const tenant of ["A", "B"]) {
  const other = tenant === "A" ? "B" : "A";
  for (const op of Object.keys(cases) as (keyof Store)[]) {
    const db = seed();
    const request = { tenant: other, id: 7 };
    assert.throws(() => bind(db, { tenant: "" }, request), /Thiếu tenant/);
    const store = bind(db, { tenant }, request);
    assert.deepEqual(Object.keys(store).sort(), Object.keys(cases).sort(), "Thiếu ca kiểm tra");
    const state = () => db.prepare("SELECT * FROM plans ORDER BY tenant").all();
    const expected = state();
    const own = expected.find(row => row.tenant === tenant)!;
    const next = cases[op](store, tenant, Number(own.bags));
    if (typeof next === "number") own.bags = next;
    assert.deepEqual(state(), expected);
    console.log(tenant, op, "OK");
    db.close();
  }
}
