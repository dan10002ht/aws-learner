import { readdirSync, readFileSync } from "node:fs";

for (const dir of ["truoc", "sau"]) {
  let count = 0;
  let lines = 0;
  for (const file of readdirSync(dir, { recursive: true, encoding: "utf8" }).sort()) {
    if (!file.endsWith(".ts")) continue;
    const source = readFileSync(dir + "/" + file, "utf8");
    count++;
    lines += source.split("\n").length - 1;
    for (const match of source.matchAll(/^import (type )?.* from "([^"]+)"/gm)) {
      const target = match[2];
      console.log(file, match[1] ? "-type->" : "->", target);
      if (dir === "sau" && file.startsWith("app/") && !target.startsWith("./")) {
        console.error("Sai chiều:", file, target);
        process.exitCode = 1;
      }
    }
  }
  console.log(dir, count, "file,", lines, "dòng");
}
