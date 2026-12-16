import { failures } from "../adapters/sqlite.ts";

export function afterFailure(id: string) {
  return failures(id) + 1 >= 3 ? "cancelled" : "past_due";
}
