const CENTS_PER_UNIT = 100;
const PERCENT_SCALE = 100;
const DISPLAY_DECIMALS = 2;

type Order = { quantity: number; discount_percent: number };

function discountedAmount(price: number, order: Order) {
  return price * order.quantity * (1 - order.discount_percent / PERCENT_SCALE);
}

export function customerTotalFixed(price: number, order: Order) {
  return discountedAmount(price, order).toFixed(DISPLAY_DECIMALS);
}

export function adminTotalRounded(price: number, order: Order) {
  return Math.round(discountedAmount(price, order) * CENTS_PER_UNIT) / CENTS_PER_UNIT;
}

export function chargeWithFlooredCents(price: number, order: Order) {
  const amount = discountedAmount(price, order);
  return { amount, cents: Math.floor(amount * CENTS_PER_UNIT) };
}
