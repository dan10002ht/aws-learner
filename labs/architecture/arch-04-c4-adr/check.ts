import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dir = process.argv[2] ?? "sau";
const files = readdirSync(dir).filter(name => name.endsWith(".md")).sort();
const errors: string[] = [];
if (!files.length) errors.push("Không tìm thấy ADR");

for (const name of files) {
  const text = readFileSync(join(dir, name), "utf8").replaceAll("\r\n", "\n");
  const sections = new Map<string, string>();
  for (const block of text.split(/^## /m).slice(1)) {
    const [title, ...lines] = block.split("\n");
    sections.set(title.trim(), lines.join("\n").trim());
  }
  for (const title of ["Context", "Decision", "Status", "Consequences"]) {
    if (!sections.get(title)) errors.push(`${name}: thiếu ${title}`);
  }
  const status = sections.get("Status")?.split("\n")[0].trim();
  if (status && !["proposed", "accepted", "deprecated", "superseded"].includes(status)) {
    errors.push(`${name}: trạng thái sai (${status})`);
  }
  for (const line of text.split("\n")) {
    if (!/^Supersede(s|d by):/i.test(line)) continue;
    const target = line.match(/^Supersede(?:s|d by): \[[^\]]+\]\(([^)]+)\)$/i)?.[1];
    if (!target || !files.includes(target) || target === name) {
      errors.push(`${name}: liên kết sai (${line})`);
    }
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Đúng hình thức: ${files.length} ADR`);
}
