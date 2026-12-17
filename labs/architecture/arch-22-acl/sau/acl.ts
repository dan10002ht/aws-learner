import type { Intent } from "../provider.ts";
import type { Outcome } from "./billing.ts";

export function translate(i: Intent, due: number, alert: (msg: string) => void): Outcome {
  if (!i.dispute) {
    if (i.state === "captured") {
      const usd = i.capture?.usd;
      if (usd && /^\d+\.\d{2}$/.test(usd) && Number(usd.replace(".", "")) === due) return "paid";
    }
    if (!i.capture && i.state === "declined") return "failed";
    if (!i.capture && ["authorized", "processing"].includes(i.state)) return "pending";
  }
  alert(`${i.ref}/${i.state}`);
  return "unknown";
}
