import { openTwo, show } from "../db.ts";
import { canSkip, loadCycles, markSkipped } from "./cycles.ts";

// Ca 1: màn khách có kiểm luật, màn admin ghi thẳng.
{
  const [db] = openTwo();
  for (const n of [1, 2, 3]) if (canSkip(loadCycles(db, "s1"), n)) markSkipped(db, "s1", n);
  console.log("khách bỏ 1, 2, 3 :", show(db));
  markSkipped(db, "s1", 3);
  console.log("admin bỏ 3       :", show(db));
}

// Ca 2: cả hai request đều kiểm luật, nhưng cùng đọc trước khi bên kia ghi.
{
  const [a, b] = openTwo();
  markSkipped(a, "s1", 1);
  const seenByA = loadCycles(a, "s1");
  const seenByB = loadCycles(b, "s1");
  console.log("A được bỏ kỳ 2?  :", canSkip(seenByA, 2));
  console.log("B được bỏ kỳ 3?  :", canSkip(seenByB, 3));
  markSkipped(a, "s1", 2);
  markSkipped(b, "s1", 3);
  console.log("sau khi cả hai ghi:", show(a));
}
