import { quote } from "./core.ts";
import { order, registry } from "./campaign.ts";

const result = await quote(2000, order, registry);
for (const { name, before, after } of result.lines) {
  console.log(name, before, "-", before - after, "=", after);
}
console.log("Tổng (cent)", result.cents);
