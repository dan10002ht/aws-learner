import { readFileSync } from "node:fs";

const file = process.argv[2] ?? "mau.md";
const text = readFileSync(file, "utf8").replaceAll("\r\n", "\n");
const required = ["Vấn đề", "Phương án", "Chi phí", "Rủi ro", "Cách đảo lại", "Câu hỏi mở"];
const sections = new Map<string, string>();
for (const block of text.split(/^## /m).slice(1)) {
  const [title, ...lines] = block.split("\n");
  sections.set(title.trim(), lines.join("\n").trim());
}
const missing = required.filter(key => !sections.get(key));
const limit = 300;
const count = text.replace(/^#{1,6} +/gm, "").match(/\S+/g)?.length ?? 0;
console.log(`${file}: ${required.length - missing.length}/${required.length} mục, ${count}/${limit} đơn vị`);
if (missing.length) console.log("Thiếu " + missing.join(", "));
if (count > limit) console.log(`Vượt ${count - limit} đơn vị`);
if (missing.length || count > limit) process.exitCode = 1;
