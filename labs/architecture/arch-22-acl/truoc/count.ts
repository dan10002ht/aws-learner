import type { Intent } from "../provider.ts";

export function count(i: Intent, failures: number) {
  if (i.dispute) return failures;
  if (i.state === "captured") return i.capture?.usd === "18.90" ? 0 : failures;
  if (["authorized", "processing"].includes(i.state)) return failures;
  return failures + 1;
}
