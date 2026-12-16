import { spawnSync } from "node:child_process";

for (const kind of ["tang", "slice"]) {
  const diff = spawnSync("git", ["diff", "--no-index", "--numstat", "truoc/" + kind, "sau/" + kind], { encoding: "utf8" });
  if (diff.status !== 1) throw new Error(diff.stderr || "Không có thay đổi");
  let added = 0;
  let deleted = 0;
  const rows = diff.stdout.trim().split("\n");
  for (const row of rows) {
    const [a, d] = row.split("\t");
    added += Number(a);
    deleted += Number(d);
  }
  console.log(`${kind}: ${rows.length} file, +${added} -${deleted}, tổng ${added + deleted}`);
}
