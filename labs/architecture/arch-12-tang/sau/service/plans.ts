import { get, count, setPaused } from "../data/store.ts";

export function status(id: number) {
  return get(id);
}

export function total() {
  return count();
}

export function pause(id: number) {
  if (get(id) !== "active") return "denied";
  setPaused(id);
  return "paused";
}
