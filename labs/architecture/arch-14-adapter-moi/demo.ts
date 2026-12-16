import { billing } from "../s2-hexagonal/src/app/charge.ts";
import { chargeCard, charges } from "../s2-hexagonal/src/adapters/gateway.ts";
import { sendMail, outbox } from "../s2-hexagonal/src/adapters/mailer.ts";
import { second } from "./fixture.ts";
import { memoryBilling } from "./memory.ts";

const { store, deliveries } = memoryBilling();
const charge = billing(store, chargeCard, sendMail);
await charge(second);
console.log("Cent đã yêu cầu:", charges.map(c => c.cents).join(", "));
console.log("Thứ tự giao:", deliveries.map(d => d.number).join(", "));
console.log("Thư:", outbox.map(m => m.subject).join(" | "));
