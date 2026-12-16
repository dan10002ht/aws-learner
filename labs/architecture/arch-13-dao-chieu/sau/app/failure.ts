import type { Failures } from "./port.ts";

export function afterFailure(id: string, failures: Failures) {
  return failures(id) + 1 >= 3 ? "cancelled" : "past_due";
}
