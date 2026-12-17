import { seed } from "./db.ts";
import { bind } from "./kho.ts";

const db = seed();
const request = { id: 7, tenant: "B" };
const plans = bind(db, { tenant: "A" }, request);
console.log("A / 7", JSON.stringify(plans.find(request.id)));
db.close();
