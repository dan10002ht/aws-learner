import { openStore } from "../s3-domain/src/adapters/sqlite.ts";
import { Conflict } from "../s3-domain/src/app/ports.ts";
import { TooManySkips } from "../s3-domain/src/domain/subscription.ts";
import { make } from "../s3-domain/test/fixture.ts";

export type Boundary = "goi" | "ky";
export const targets = [1, 6, 3, 4];

export function simulate(boundary: Boundary, numbers: number[], initial: number[] = []) {
  const { db, store } = openStore(":memory:");
  try {
    const sub = make();
    for (const n of initial) sub.skip(n);
    store.save(sub);
    db.exec("ALTER TABLE cycles ADD COLUMN version INTEGER NOT NULL DEFAULT 1");
    const version = db.prepare("SELECT version FROM cycles WHERE subscription_id = ? AND number = ?");
    const update = db.prepare(`
      UPDATE cycles SET status = 'skipped', version = version + 1
      WHERE subscription_id = ? AND number = ? AND version = ?
    `);
    const changes = () => Number(db.prepare("SELECT total_changes() AS n").get()!.n);
    const pending = numbers.map(n => {
      const copy = store.get(sub.id)!;
      copy.skip(n);
      const expected = version.get(sub.id, n)!.version;
      return () => {
        if (boundary === "goi") store.save(copy);
        else if (update.run(sub.id, n, expected).changes !== 1) throw new Conflict();
      };
    });
    const before = changes();
    const conflicts: number[] = [];
    for (const [i, save] of pending.entries()) {
      try {
        save();
      } catch (error) {
        if (!(error instanceof Conflict)) throw error;
        conflicts.push(numbers[i]);
      }
    }
    const rows = changes() - before;
    const skipped = db.prepare("SELECT number FROM cycles WHERE subscription_id = ? AND status = 'skipped' ORDER BY number")
      .all(sub.id).map(row => Number(row.number));
    let valid = true;
    try {
      store.get(sub.id);
    } catch (error) {
      if (!(error instanceof TooManySkips)) throw error;
      valid = false;
    }
    return { conflicts, rows, skipped, valid };
  } finally {
    db.close();
  }
}
