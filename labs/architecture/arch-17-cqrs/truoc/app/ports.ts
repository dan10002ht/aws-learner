import type { Cycle, Plan, Subscription } from "./types.ts";

export type NewId = () => string;
export type Notify = (email: string, subject: string) => Promise<void>;
export type CollectPayment = (token: string, cents: number) => Promise<{ ok: boolean }>;

export type Subscriptions = {
  plan(id: string): Plan | undefined;
  find(id: string): Subscription | undefined;
  add(sub: Subscription): void;
  schedule(id: string, number: number, due: string): void;
  details(id: string): (Subscription & { plan_name: string; price: number }) | undefined;
  orderedCycles(id: string): Cycle[];
  skip(id: string, number: number): void;
  setStatus(id: string, status: string): void;
  cancelScheduled(id: string): void;
};

export type Administration = Pick<Subscriptions, "find" | "plan"> & {
  all(): Subscription[];
  nextDue(id: string): string | null;
  skipScheduled(id: string, number: number): void;
};

export type DueCycle = Subscription & { number: number; price: number };
export type Billing = {
  dueCycles(today: string): DueCycle[];
  failureCount(id: string): number;
  recordFailure(cycle: DueCycle, status: string, failures: number): void;
  recordPayment(cycle: DueCycle, amount: number): void;
};
