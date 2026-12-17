import { expectations } from "./consumer-contract.ts";
import { fixture } from "./provider.ts";

const [, , version, active] = process.argv;
const provider = fixture(version);
try {
  if (!["old", "new", "both"].includes(active)) throw new Error("old | new | both");
  for (const name of ["old", "new"] as const) {
    if (active !== "both" && active !== name) continue;
    expectations[name](provider.lookup);
    console.log(version, name, "PASS");
  }
} catch (error) {
  console.error(version, active, "FAIL", (error as Error).message.split("\n")[0]);
  process.exitCode = 1;
} finally {
  provider.close();
}
