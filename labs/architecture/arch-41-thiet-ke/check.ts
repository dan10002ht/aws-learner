import { readFileSync } from "node:fs";
import { join } from "node:path";

const folder = process.argv[2] ?? "mau";
const specs = [
  ["kich-ban", "tinhHuong phanHoi do", 3, 4],
  ["su-kien", "lenh daXayRa ngoaiLe cauHoi"],
  ["mien", "cotLoi hoTro thuatNgu ranhGioi"],
  ["ban-do", "nguon benNhan hopDong docLap"],
  ["c4", "context container"],
  ["adr", "boiCanh chon loai heQua xemLai", 2, 3],
] as const;

for (const [name, keys, min, max] of specs) {
  try {
    const data = JSON.parse(readFileSync(join(folder, name + ".json"), "utf8"));
    const rows = min ? data : [data];
    if (!Array.isArray(rows) || (min && (rows.length < min || rows.length > max!))) {
      throw Error(`cần ${min}–${max} mục`);
    }
    for (const [index, row] of rows.entries()) {
      for (const key of keys.split(" ")) {
        if (typeof row?.[key] !== "string" || !row[key].trim()) throw Error(`mục ${index + 1} thiếu ${key}`);
      }
      if (name === "kich-ban" && !/\d/.test(row.do)) throw Error(`mục ${index + 1} thiếu số đo`);
      if (name === "adr" && row.chon.trim() === row.loai.trim()) throw Error("phương án bị loại trùng lựa chọn");
    }
  } catch (e) {
    console.error(name + ": " + (e instanceof Error ? e.message : "không đọc được"));
    process.exitCode = 1;
  }
}
if (!process.exitCode) console.log("Đủ 6 phần. Chỉ kiểm hình thức.");
