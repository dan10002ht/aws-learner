import { customerTotalFixed, adminTotalRounded, chargeWithFlooredCents } from "../s2-hexagonal/src/app/pricing.ts";
import { Money } from "../s3-domain/src/domain/money.ts";

function s2(priceCents: number, quantity: number, discount_percent: number) {
  const price = priceCents / 100;
  const order = { quantity, discount_percent };
  const payment = chargeWithFlooredCents(price, order);
  return {
    customer: customerTotalFixed(price, order),
    admin: adminTotalRounded(price, order),
    gateway: payment.cents,
  };
}

export function s3(priceCents: number, quantity: number, percent: number) {
  const total = new Money(priceCents).total(quantity, percent);
  return { customer: total.display(), admin: total.cents / 100, gateway: total.cents };
}

export function measure(version: "s2" | "s3") {
  const quote = version === "s2" ? s2 : s3;
  const rates = [0, 10, 12.5, 25, 50, 100];
  let pairs = 0, mismatch = 0, wrong = 0;
  for (let price = 1800; price <= 1899; price++) {
    for (const rate of rates) {
      const { customer, admin, gateway } = quote(price, 1, rate);
      const cents = [Number(customer.replace(".", "")), Math.round(admin * 100), gateway];
      const expected = Math.floor((price * (1000 - rate * 10) + 500) / 1000);
      pairs++;
      if (new Set(cents).size > 1) mismatch++;
      if (cents.some(n => n !== expected)) wrong++;
    }
  }
  return { pairs, mismatch, wrong };
}

const version = process.argv[2];
if (version === "s2" || version === "s3") {
  const quote = version === "s2" ? s2 : s3;
  console.log("1890 cent, giảm 25%, 1 túi", quote(1890, 1, 25));
  console.log("1890 cent, giảm 25%, 2 túi", quote(1890, 2, 25));
  console.log(measure(version));
}
