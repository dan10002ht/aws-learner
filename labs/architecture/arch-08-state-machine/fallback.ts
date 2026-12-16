import type { State } from "./types.ts";

export function resume(state: State): State | null {
  switch (state) {
    case "paused": return "active";
    default: return null;
  }
}
