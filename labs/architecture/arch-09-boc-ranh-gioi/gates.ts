export class Timeout extends Error {}
export class Refused extends Error {}

export class A {
  charges: number[] = [];
  slow = false;

  async debit(input: { token: string; cents: number }) {
    if (input.token === "bad") return { ok: false, error: "D05" } as const;
    this.charges.push(input.cents);
    if (this.slow) {
      this.slow = false;
      throw new Timeout();
    }
    return { ok: true } as const;
  }
}

export class B {
  charges: string[] = [];

  async collect(card: string, amount: string) {
    if (card === "bad") throw new Refused();
    if (!/^\d+\.\d{2}$/.test(amount)) throw new Error("format");
    this.charges.push(amount);
  }
}
