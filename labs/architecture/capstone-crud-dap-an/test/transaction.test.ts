import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { workshop } from "../src/workshop/api.ts";

test("lỗi ở câu ghi phiếu hoàn tác cả phần đã trừ kho", t => {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  const shop = workshop(db);
  const id = String(shop.open("X1"));
  db.exec(`CREATE TRIGGER stop_update BEFORE UPDATE ON tickets
    BEGIN SELECT RAISE(ABORT, 'dừng ghi phiếu'); END;`);
  assert.throws(() => shop.setQuantity(id, 2), /dừng ghi phiếu/);
  assert.equal(shop.stock()?.leftover, 10);
  assert.equal(shop.read(id)?.qty, 0);
  db.exec("DROP TRIGGER stop_update");
  assert.equal(shop.setQuantity(id, 2), "saved");
  assert.equal(shop.stock()?.leftover, 8);
});
