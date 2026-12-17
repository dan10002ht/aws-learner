import { DatabaseSync } from "node:sqlite";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { openStore } from "../src/subscriptions/adapters/sqlite.ts";
import { Conflict } from "../src/subscriptions/app/ports.ts";
import { TooManySkips } from "../src/subscriptions/domain/subscription.ts";
import { make } from "./fixture.ts";

function openTwo(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), "arch-s4-"));
  const file = join(dir, "coffee.db");
  const a = new DatabaseSync(file);
  const b = new DatabaseSync(file);
  t.after(() => {
    a.close();
    b.close();
    rmSync(dir, { recursive: true });
  });
  return { a: openStore(a), b: openStore(b), db: a };
}

test("hai kết nối sửa kỳ khác nhau vẫn xung đột version tại root", t => {
  const { a, b, db } = openTwo(t);
  const created = make();
  created.skip(1);
  a.save(created);
  const first = a.get("s1")!;
  const stale = b.get("s1")!;
  first.skip(2);
  stale.skip(3);
  const before = Number(db.prepare("SELECT total_changes() AS n").get()!.n);
  a.save(first);
  assert.equal(Number(db.prepare("SELECT total_changes() AS n").get()!.n) - before, 7);
  assert.throws(() => b.save(stale), Conflict);
  const fresh = b.get("s1")!;
  assert.equal(fresh.version, 2);
  assert.throws(() => fresh.skip(3), TooManySkips);
  fresh.skip(6);
  b.save(fresh);
  assert.equal(a.get("s1")!.version, 3);
});

test("lỗi ghi kỳ 4 rollback cả tạo mới lẫn cập nhật version và các kỳ đầu", t => {
  const { a, b, db } = openTwo(t);
  db.exec("CREATE TRIGGER bad BEFORE INSERT ON cycles WHEN NEW.number=4 BEGIN SELECT RAISE(ABORT,'kỳ 4'); END");
  assert.throws(() => a.save(make()), /kỳ 4/);
  assert.equal(b.get("s1"), undefined);
  assert.equal(db.prepare("SELECT count(*) AS n FROM cycles").get()!.n, 0);
  db.exec("DROP TRIGGER bad");
  a.save(make());
  const sub = a.get("s1")!;
  const before = sub.snapshot();
  sub.change("cancel");
  db.exec("CREATE TRIGGER bad BEFORE UPDATE ON cycles WHEN NEW.number=4 BEGIN SELECT RAISE(ABORT,'kỳ 4'); END");
  assert.throws(() => a.save(sub), /kỳ 4/);
  assert.deepEqual(b.get("s1")!.snapshot(), before);
});

test("kỳ 1 và 6 độc lập vẫn xung đột, đọc lại thì lưu được", t => {
  const { a, b } = openTwo(t);
  a.save(make());
  const first = a.get("s1")!;
  const second = b.get("s1")!;
  first.skip(1);
  second.skip(6);
  a.save(first);
  assert.throws(() => b.save(second), Conflict);
  const retry = b.get("s1")!;
  retry.skip(6);
  b.save(retry);
  assert.deepEqual(a.get("s1")!.snapshot().cycles.map(c => c.status),
    ["skipped", "scheduled", "scheduled", "scheduled", "scheduled", "skipped"]);
});
