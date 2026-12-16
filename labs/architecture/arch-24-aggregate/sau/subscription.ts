export type CycleStatus = "scheduled" | "skipped" | "paid";
type Cycle = { readonly number: number; status: CycleStatus };
export type Snapshot = { id: string; version: number; cycles: { number: number; status: CycleStatus }[] };

export class TooManySkips extends Error {}

// Aggregate root: mọi thay đổi lên các kỳ đều đi qua đây.
export class Subscription {
  readonly id: string;
  readonly version: number;
  readonly #cycles: Cycle[];

  constructor(s: Snapshot) {
    this.id = s.id;
    this.version = s.version;
    this.#cycles = s.cycles.map((c) => ({ ...c }));
    this.#assertSkipRule();
  }

  skip(number: number) {
    const cycle = this.#cycles.find((c) => c.number === number);
    if (cycle?.status !== "scheduled") throw new Error(`Kỳ ${number} không bỏ được`);
    cycle.status = "skipped";
    try {
      this.#assertSkipRule();
    } catch (e) {
      cycle.status = "scheduled";
      throw e;
    }
  }

  // Trả bản sao: sửa kết quả này không đổi được aggregate.
  snapshot(): Snapshot {
    return { id: this.id, version: this.version, cycles: this.#cycles.map((c) => ({ ...c })) };
  }

  #assertSkipRule() {
    let run = 0;
    for (const c of this.#cycles) {
      run = c.status === "skipped" ? run + 1 : 0;
      if (run > 2) throw new TooManySkips("Không bỏ quá 2 kỳ liền nhau");
    }
  }
}
