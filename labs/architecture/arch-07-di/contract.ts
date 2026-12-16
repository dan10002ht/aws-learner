import { alpha, beta } from "./services.ts";
import type { Gateway } from "./after.ts";

async function contract(gateway: Gateway) {
  for (const [token, expected] of [["card_ok", true], ["card_declined", false]] as const) {
    const result = await gateway(token, 1200);
    if (result.ok !== expected) throw new Error(token + " phải trả ok=" + expected);
  }
}

for (const [name, gateway] of Object.entries({ alpha, beta })) {
  try {
    await contract(gateway);
    console.log(name, "PASS");
  } catch (error) {
    console.log(name, "FAIL:", (error as Error).message);
    process.exitCode = 1;
  }
}
