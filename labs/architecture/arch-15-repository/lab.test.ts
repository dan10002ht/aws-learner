import { test } from "node:test";
import assert from "node:assert/strict";
import { create } from "./create.ts";
import { example, transaction } from "./db.ts";
import { Conflict, repository } from "./repository.ts";

test("lỗi ở kỳ 4 hoàn tác cả gói và ba kỳ đầu", () => example((a, b) => {
  a.exec("CREATE TRIGGER fail BEFORE INSERT ON cycles WHEN NEW.number = 4 BEGIN SELECT RAISE(ABORT, 'kỳ 4'); END");
  assert.throws(() => create(repository(a), transaction(a), "s1", "2026-01-01"), /kỳ 4/);
  for (const table of ["subscriptions", "cycles"]) {
    assert.equal(b.prepare(`SELECT count(*) AS n FROM ${table}`).get()!.n, 0);
  }
}));

test("từ chối bản cũ rồi áp lại riêng yêu cầu đổi thẻ", () => example((a, b) => {
  const first = repository(a);
  const second = repository(b);
  create(first, transaction(a), "s1", "2026-01-01");
  assert.equal(b.prepare("SELECT count(*) AS n FROM cycles").get()!.n, 6);
  const old = second.forEdit("s1");
  first.save({ ...first.forEdit("s1"), bags: 3 });
  assert.throws(() => second.save({ ...old, card: "B" }), Conflict);
  second.save({ ...second.forEdit("s1"), card: "B" });
  assert.deepEqual(first.forEdit("s1"), { id: "s1", bags: 3, card: "B", version: 3 });
}));
