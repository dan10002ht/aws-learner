import { readFileSync } from "node:fs";

const required = ["Context", "Decision", "Status", "Consequences", "Loại", "Xem lại"];
const files = process.argv.slice(2);
if (!files.length) {
  console.error("Dùng node check.ts <file.md> ...");
  process.exitCode = 1;
}
for (const file of files) {
  const sections = new Map<string, string>();
  const text = readFileSync(file, "utf8").replaceAll("\r\n", "\n");
  for (const block of text.split(/^## /m).slice(1)) {
    const [title, ...lines] = block.split("\n");
    sections.set(title.trim(), lines.join("\n").trim());
  }
  const missing = required.filter(key => !sections.get(key));
  const count = required.length - missing.length;
  console.log(`${file}: ${count}/${required.length} mục${missing.length ? ", thiếu " + missing.join(", ") : ""}`);
  if (missing.length) process.exitCode = 1;
}
