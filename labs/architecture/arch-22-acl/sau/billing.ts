export type Outcome = "paid" | "failed" | "pending" | "unknown";

export function count(result: Outcome, failures: number) {
  if (result === "paid") return 0;
  return result === "failed" ? failures + 1 : failures;
}

export function screen(result: Outcome) {
  return { paid: "Đã thu", failed: "Bị từ chối", pending: "Đang xử lý", unknown: "Cần đối chiếu" }[result];
}
