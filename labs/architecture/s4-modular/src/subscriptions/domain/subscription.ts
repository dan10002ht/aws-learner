import { RuleViolation } from "./errors.ts";
import type { Money } from "./money.ts";
import { canCharge, transition, type Action, type State } from "./state.ts";

type Cycle = {
  number: number;
  due_date: string;
  status: "scheduled" | "failed" | "paid" | "cancelled" | "skipped";
  amount_cents: number | null;
};
export type Terms = {
  id: string;
  customer_email: string;
  plan_id: string;
  quantity: number;
  discount_percent: number;
  card_token: string;
};
export type Snapshot = Terms & { version: number; status: State; failed_count: number; cycles: Cycle[] };
export type DomainEvent =
  | { type: "SubscriptionCreated" | "SubscriptionPaused" | "SubscriptionResumed" | "PaymentDeclined" }
  | { type: "SubscriptionCancelled"; reason: "customer" | "failures" }
  | { type: "CycleSkipped" | "CyclePaid"; number: number };

export class TooManySkips extends RuleViolation {}

const INITIAL_CYCLES = 6;

export class Subscription {
  readonly #s: Snapshot;

  static create(terms: Terms, startDate: string, intervalDays: number) {
    const start = new Date(startDate);
    if (!Number.isFinite(start.getTime()) || start.toISOString().slice(0, 10) !== startDate) {
      throw new RuleViolation("bad start date");
    }
    const cycles = Array.from({ length: INITIAL_CYCLES }, (_, i): Cycle => ({
      number: i + 1, status: "scheduled", amount_cents: null,
      due_date: new Date(start.getTime() + i * intervalDays * 86_400_000).toISOString().slice(0, 10),
    }));
    return new Subscription({ ...terms, version: 0, status: "active", failed_count: 0, cycles });
  }

  constructor(s: Snapshot) {
    this.#s = structuredClone(s);
    if (this.#s.cycles.length !== INITIAL_CYCLES || this.#s.cycles.some((c, i) => c.number !== i + 1)) {
      throw new RuleViolation("invalid schedule");
    }
    this.#assertSkipRule();
  }

  get id() { return this.#s.id; }
  get email() { return this.#s.customer_email; }
  get version() { return this.#s.version; }
  snapshot() { return structuredClone(this.#s); }

  #assertSkipRule() {
    let run = 0;
    for (const c of this.#s.cycles) {
      run = c.status === "skipped" ? run + 1 : 0;
      if (run > 2) throw new TooManySkips("too many skips in a row");
    }
  }

  skip(number: number): DomainEvent {
    if (this.#s.status !== "active") throw new RuleViolation("subscription is not active");
    const cycle = this.#s.cycles.find(c => c.number === number);
    if (!cycle) throw new RuleViolation("cycle not found");
    if (cycle.status !== "scheduled") throw new RuleViolation("cycle is " + cycle.status);
    cycle.status = "skipped";
    try {
      this.#assertSkipRule();
    } catch (error) {
      cycle.status = "scheduled";
      throw error;
    }
    return { type: "CycleSkipped", number };
  }

  #move(action: Action) {
    const s = this.#s;
    Object.assign(s, transition(s.status, s.failed_count, action));
    if (s.status === "cancelled") {
      for (const c of s.cycles) if (c.status === "scheduled") c.status = "cancelled";
    }
  }

  change(action: "pause" | "resume" | "cancel"): DomainEvent | undefined {
    if (action === "pause" && this.#s.status === "paused") return;
    if (action === "cancel" && this.#s.status === "cancelled") return;
    this.#move(action);
    if (action === "cancel") return { type: "SubscriptionCancelled", reason: "customer" };
    return { type: action === "pause" ? "SubscriptionPaused" : "SubscriptionResumed" };
  }

  canCollect(number: number, today: string) {
    return canCharge(this.#s.status) && this.#s.cycles.some(c => c.number === number &&
      c.due_date <= today && (c.status === "scheduled" || c.status === "failed"));
  }

  record(number: number, today: string, payment: Money | null): DomainEvent {
    if (!this.canCollect(number, today)) throw new RuleViolation("cycle not due");
    const cycle = this.#s.cycles.find(c => c.number === number)!;
    cycle.status = payment ? "paid" : "failed";
    cycle.amount_cents = payment?.cents ?? null;
    this.#move(payment ? "pay" : "fail");
    if (payment) return { type: "CyclePaid", number };
    if (this.#s.status === "cancelled") return { type: "SubscriptionCancelled", reason: "failures" };
    return { type: "PaymentDeclined" };
  }
}
