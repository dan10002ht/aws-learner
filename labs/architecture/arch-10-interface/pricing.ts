const CENTS_PER_UNIT = 100;
const PERCENT_SCALE = 100;

type Order = { quantity: number; discount_percent: number };

function discountedAmount(price: number, order: Order) {
  return price * order.quantity * (1 - order.discount_percent / PERCENT_SCALE);
}

export function chargeWithFlooredCents(price: number, order: Order) {
  const amount = discountedAmount(price, order);
  return { amount, cents: Math.floor(amount * CENTS_PER_UNIT) };
}
