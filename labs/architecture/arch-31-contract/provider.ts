import { DatabaseSync } from "node:sqlite";
import { delivery } from "./api.ts";

export function fixture(version: string) {
  const db = new DatabaseSync(":memory:");
  const deliver = delivery(db);
  deliver("S7", 2);
  return {
    close: () => db.close(),
    lookup(id: string, cycle: number) {
      const row = db.prepare("SELECT status FROM deliveries WHERE subscription_id = ? AND cycle_number = ?")
        .get(id, cycle);
      if (!row) return null;
      const status = row.status;
      switch (version) {
        case "before": return { status };
        case "expand": return { status, state: status };
        case "final": return { state: status };
        default: throw new Error("before | expand | final");
      }
    },
  };
}
