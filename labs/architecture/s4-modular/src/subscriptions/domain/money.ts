import { RuleViolation } from "./errors.ts";

export class Money {
  readonly cents: number;

  constructor(cents: number) {
    if (!Number.isSafeInteger(cents) || cents < 0) throw new RuleViolation("bad amount");
    this.cents = cents;
    Object.freeze(this);
  }

  total(quantity: number, percent: number) {
    if (!Number.isSafeInteger(quantity) || quantity < 1) throw new RuleViolation("bad quantity");
    if (!Number.isFinite(percent) || percent < 0 || percent > 100) throw new RuleViolation("bad discount");
    // Đọc phần trăm dưới dạng phân số, kể cả khi JS in 1e-7.
    const [digits, exponent = "0"] = String(percent).split("e");
    const places = (digits.split(".")[1]?.length ?? 0) - Number(exponent);
    const denominator = 100n * 10n ** BigInt(places);
    const remaining = denominator - BigInt(digits.replace(".", ""));
    const numerator = BigInt(this.cents) * BigInt(quantity) * remaining;
    return new Money(Number((numerator + denominator / 2n) / denominator));
  }

  display() {
    return Math.floor(this.cents / 100) + "." + String(this.cents % 100).padStart(2, "0");
  }
}
