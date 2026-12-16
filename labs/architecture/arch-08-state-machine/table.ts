import type { State, Event } from "./types.ts";
type Cell = State | "reject" | "failure";
type Row = Record<Event, Cell>;

export const table: Record<State, Row> = {
  active:    { pause: "paused", resume: "reject", fail: "failure", pay: "active", cancel: "cancelled" },
  paused:    { pause: "reject", resume: "active", fail: "reject", pay: "reject", cancel: "cancelled" },
  past_due:  { pause: "reject", resume: "reject", fail: "failure", pay: "active", cancel: "cancelled" },
  cancelled: { pause: "reject", resume: "reject", fail: "reject", pay: "reject", cancel: "reject" },
};

export type Subscription = { status: State; failures: number };

export function transition(sub: Subscription, event: Event): Subscription | null {
  const cell = table[sub.status][event];
  if (cell === "reject") return null;
  if (cell === "failure") {
    const failures = sub.failures + 1;
    return { status: failures >= 3 ? "cancelled" : "past_due", failures };
  }
  return { status: cell, failures: event === "pay" ? 0 : sub.failures };
}

export function canCharge(state: State) {
  return table[state].fail !== "reject" && table[state].pay !== "reject";
}
