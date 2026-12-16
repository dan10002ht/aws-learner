import { open } from "./fixture.ts";

const phase = process.argv[2] === "sau" ? "sau" : "truoc";
for (const [kind, path] of [["tang", "adapters/http"], ["slice", "skip/post"]]) {
  const { post } = await import(`./${phase}/${kind}/${path}.ts`);
  const db = open(phase + "/" + kind);
  const result = post(db, "s1", 2, { reason: "  đi vắng  " });
  const row = db.prepare("SELECT * FROM cycles WHERE number = 2").get()!;
  console.log(`${kind}: ${result}, kỳ 2=${row.status}, lý do=${row.reason ?? "—"}`);
  console.log(`${kind}: lý do trống ở kỳ 4 → ${post(db, "s1", 4, { reason: "  " })}`);
  db.close();
}

const { preview } = await import(`./${phase}/slice/preview/check.ts`);
const { post } = await import(`./${phase}/slice/skip/post.ts`);
const db = open(phase + "/slice", [1, 3]);
console.log(`đã bỏ 1 và 3, thử kỳ 2: xem trước=${preview(db, "s1", 2)}, lưu=${post(db, "s1", 2, { reason: "đi vắng" })}`);
db.close();
