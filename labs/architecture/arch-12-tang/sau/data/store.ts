const plans = new Map([[1, "active"], [2, "paused"]]);

export function get(id: number) {
  return plans.get(id);
}

export function count() {
  return plans.size;
}

export function setPaused(id: number) {
  plans.set(id, "paused");
}
