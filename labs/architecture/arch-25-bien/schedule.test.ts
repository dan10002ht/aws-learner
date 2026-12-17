import assert from "node:assert/strict";
import { test } from "node:test";
import { simulate, targets } from "./schedule.ts";

test("cùng phiên bản gói chỉ ghi được lần đầu", () => {
  for (let n = 1; n <= targets.length; n++) {
    assert.deepEqual(simulate("goi", targets.slice(0, n)),
      { conflicts: targets.slice(1, n), rows: 7, skipped: [targets[0]], valid: true });
  }
});

test("nhóm kỳ độc lập phải giữ lịch hợp lệ", () => {
  for (let n = 1; n <= targets.length; n++) {
    const list = targets.slice(0, n);
    const result = simulate("ky", list);
    assert.equal(result.valid, true);
    assert.deepEqual(result, { conflicts: [], rows: n, skipped: list.sort((a, b) => a - b), valid: true });
  }
});

test("cùng sửa kỳ 6 vẫn tranh phiên bản kỳ", () => {
  assert.deepEqual(simulate("ky", [6, 6]), { conflicts: [6], rows: 1, skipped: [6], valid: true });
});

test("hai đầu của chuỗi, thử cả hai thứ tự", () => {
  for (const list of [[2, 4], [4, 2]]) {
    assert.deepEqual(simulate("ky", list, [3]), { conflicts: [], rows: 2, skipped: [2, 3, 4], valid: false });
    const result = simulate("goi", list, [3]);
    assert.deepEqual(result.conflicts, [list[1]]);
    assert.deepEqual(result.skipped, [list[0], 3].sort((a, b) => a - b));
    assert.ok(result.valid);
  }
});
