import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { delivery as legacy } from "./legacy.ts";
import { delivery as next } from "./next.ts";

export function bucket(id: string) {
  return createHash("sha256").update(id).digest().readUInt32BE(0) % 100;
}

function last(db: DatabaseSync) {
  return db.prepare("SELECT subscription_id, cycle_number, status FROM deliveries WHERE id = last_insert_rowid()").get();
}

export function delivery(db: DatabaseSync) {
  const old = legacy(db);
  const mode = process.env.STAGE;
  if (mode === "shadow" || mode === "drift") {
    const mirror = new DatabaseSync(":memory:");
    const compare = next(mirror);
    return (id: string, number: number) => {
      old(id, number);
      try {
        compare(id, number);
        const a = last(db), b = last(mirror);
        if (!a || !b || JSON.stringify(a) !== JSON.stringify(b)) {
          console.warn("Lệch", id, number, a?.status, b?.status);
        }
      } catch {
        console.warn("Lỗi bản bóng", id, number);
      }
    };
  }
  const percent = Number(mode);
  const modern = percent === 0 ? old : next(db);
  return (id: string, number: number) => {
    const selected = bucket(id) < percent;
    if (process.env.TRACE === "1") console.log(selected ? "mới" : "cũ", id);
    (selected ? modern : old)(id, number);
  };
}
