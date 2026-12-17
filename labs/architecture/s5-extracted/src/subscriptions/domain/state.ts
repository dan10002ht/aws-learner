import { RuleViolation } from "./errors.ts";

export type State = "active" | "paused" | "past_due" | "cancelled";
export type Action = "pause" | "resume" | "pay" | "fail" | "cancel";
type Cell = State | "failure" | null;

const table: Record<State, Record<Action, Cell>> = {
  active:    { pause: "paused", resume: null,     pay: "active", fail: "failure", cancel: "cancelled" },
  paused:    { pause: null,     resume: "active", pay: null,     fail: null,      cancel: "cancelled" },
  past_due:  { pause: null,     resume: null,     pay: "active", fail: "failure", cancel: "cancelled" },
  cancelled: { pause: null,     resume: null,     pay: null,     fail: null,      cancel: null },
};

export function canCharge(status: State) {
  return table[status].pay !== null && table[status].fail !== null;
}

export function transition(status: State, failures: number, action: Action) {
  const cell = table[status][action];
  if (!cell) throw new RuleViolation(status);
  const failed_count = action === "pay" ? 0 : failures + Number(action === "fail");
  const next: State = cell === "failure" ? (failed_count >= 3 ? "cancelled" : "past_due") : cell;
  return { status: next, failed_count };
}
