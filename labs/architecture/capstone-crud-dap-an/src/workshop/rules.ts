export function price(qty: number) {
  return 50000 + qty * 30000;
}

export function required(oldQty: number, qty: number, paid: number | null) {
  if (paid !== null) return null;
  return qty - oldQty;
}
