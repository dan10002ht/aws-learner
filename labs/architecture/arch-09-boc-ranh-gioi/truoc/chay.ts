import { A } from "../gates.ts";
import { renew } from "./renew.ts";
import { resumeDebt } from "./resumeDebt.ts";

const gate = new A();
console.log(await renew(gate, "good", 1890), await resumeDebt(gate, "good", 425));
console.log(JSON.stringify(gate.charges));
