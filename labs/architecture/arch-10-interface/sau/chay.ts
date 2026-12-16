import { job, admin } from "./callers.ts";
import { collect } from "./billing.ts";
import { receipts } from "../data.ts";
import { charges } from "../gateway.ts";

console.log("job", await job("s1", 1));
console.log("admin", await admin("s2", 1));
const extra = { id: "s1", number: 1, preview: true };
try {
  await collect(extra);
} catch (error) {
  if (!(error instanceof TypeError)) throw error;
  console.log("blocked", error.message);
}
const deliveries: string[] = [];
try {
  await admin("s3", 1);
  deliveries.push("s3/1");
} catch (error) {
  if (!(error instanceof Error)) throw error;
  console.log("s3", error.message);
}
console.log("cents", JSON.stringify(charges.map(c => c.cents)), "receipts", receipts.length);
console.log("deliveries", JSON.stringify(deliveries));
