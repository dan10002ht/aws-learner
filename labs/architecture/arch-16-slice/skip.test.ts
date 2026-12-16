import { test } from "node:test";
import assert from "node:assert/strict";
import { open } from "./fixture.ts";
import { post as layered } from "./sau/tang/adapters/http.ts";
import { post as sliced } from "./sau/slice/skip/post.ts";
import { preview } from "./sau/slice/preview/check.ts";

for (const [kind, post] of [["tang", layered], ["slice", sliced]] as const) {
  test(kind + " giữ nguyên kỳ khi lý do sai, lưu lý do đã cắt khoảng trắng", () => {
    const db = open("sau/" + kind);
    for (const reason of [undefined, 42, "  "]) {
      assert.equal(post(db, "s1", 2, { reason }), "invalid");
    }
    assert.equal(post(db, "s1", 2, { reason: "  đi vắng  " }), "ok");
    assert.equal(db.prepare("SELECT reason FROM cycles WHERE number = 2").get()!.reason, "đi vắng");
    assert.equal(post(db, "s1", 2, { reason: "khác" }), "unavailable");
    db.close();
  });
}

test("xem trước và lưu cùng áp dụng giới hạn hai kỳ", () => {
  for (const skipped of [[1], [1, 3]]) {
    const db = open("sau/slice", skipped);
    const expected = skipped.length === 1 ? "ok" : "limit";
    assert.equal(preview(db, "s1", 2), expected);
    assert.equal(sliced(db, "s1", 2, { reason: "đi vắng" }), expected);
    db.close();
  }
});
