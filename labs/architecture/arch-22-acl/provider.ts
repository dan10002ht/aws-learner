export type Intent = {
  ref: string;
  state: string;
  capture: { usd: string } | null;
  dispute: boolean;
};

export function intent(state: string, usd = "18.90", dispute = false): Intent {
  const capture = ["captured", "posted"].includes(state) ? { usd } : null;
  return { ref: "I7", state, capture, dispute };
}
