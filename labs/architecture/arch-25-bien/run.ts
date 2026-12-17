import { simulate, targets } from "./schedule.ts";

const boundary = process.argv[2];
if (boundary !== "goi" && boundary !== "ky") throw new Error("Chọn goi hoặc ky");
for (let n = 1; n <= targets.length; n++) {
  const result = simulate(boundary, targets.slice(0, n));
  const count = result.conflicts.length;
  console.log(`N=${n} xung đột=${count}/${n} (${(100 * count / n).toFixed(1)}%) ghi=${result.rows} bỏ=${result.skipped} hợp lệ=${result.valid}`);
}
console.log("Đã bỏ 3, xin bỏ 2 và 4", simulate(boundary, [2, 4], [3]));
