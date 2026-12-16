import { job, admin } from "./callers.ts";
import { bill } from "./billing.ts";
import { load, receipts } from "../data.ts";
import { charges } from "../gateway.ts";
import { chargeWithFlooredCents } from "../pricing.ts";

console.log("job", await job("s1", 1));
console.log("admin", await admin("s2", 1));
const c = load("s1", 1);
const { cents } = chargeWithFlooredCents(c.price, c);
console.log("swapped", await bill(c.id, c.number, c.card_token, cents, c.customer_email, false, true));
console.log("cents", JSON.stringify(charges.map(c => c.cents)), "receipts", receipts.length);
