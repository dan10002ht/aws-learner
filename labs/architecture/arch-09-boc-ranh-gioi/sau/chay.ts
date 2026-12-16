import { A, B, Timeout } from "../gates.ts";
import { adaptA, adaptB, retry } from "./charge.ts";
import { renew } from "./renew.ts";
import { resumeDebt } from "./resumeDebt.ts";

function makeCharge(gate: A | B) {
  return gate instanceof A ? adaptA(gate) : adaptB(gate);
}

for (const gate of [new A(), new B()]) {
  const charge = makeCharge(gate);
  console.log(await renew(charge, "good", 1890), await resumeDebt(charge, "good", 425));
  console.log(await renew(charge, "bad", 1890), JSON.stringify(gate.charges));
}

const slow = new A();
slow.slow = true;
const collect = makeCharge(slow);
try {
  console.log(await renew(collect, "good", 1890));
} catch (error) {
  if (!(error instanceof Timeout)) throw error;
  console.log("unknown");
}
console.log("charges", JSON.stringify(slow.charges));
