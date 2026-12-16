export const states = ["active", "paused", "past_due", "cancelled"] as const;
export const events = ["pause", "resume", "fail", "pay", "cancel"] as const;
export type State = typeof states[number];
export type Event = typeof events[number];
