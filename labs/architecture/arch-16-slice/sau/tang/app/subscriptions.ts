import type { Store } from "./ports.ts";

export function skipCycle(store: Store, id: string, number: number, reason: string) {
  if (!store.active(id)) return "inactive";
  const cycles = store.orderedCycles(id);
  if (cycles.find(c => c.number === number)?.status !== "scheduled") return "unavailable";
  const skipped = new Set(cycles.filter(c => c.status === "skipped").map(c => c.number));
  let consecutive = 1;
  for (let n = number - 1; skipped.has(n); n--) consecutive++;
  for (let n = number + 1; skipped.has(n); n++) consecutive++;
  if (consecutive > 2) return "limit";
  store.skip(id, number, reason);
  return "ok";
}
