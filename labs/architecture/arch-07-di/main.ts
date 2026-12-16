import { chargeDueCycles as before } from "./before.ts";
import { chargeDueCycles as after } from "./after.ts";
import { alpha, beta, calls, outbox, mail } from "./services.ts";
import { sample } from "./sample.ts";

const cycles = sample();
try {
  if (process.argv[2] === "before") await before(cycles);
  else await after(cycles, alpha, mail);
} catch (error) {
  console.log("Dừng:", (error as Error).message);
  process.exitCode = 1;
}
console.log(calls.join(" "));
console.log(cycles.map(c => c.status).join(" "), "mail:", outbox.length);
