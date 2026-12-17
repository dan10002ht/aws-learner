import type { Intent } from "../provider.ts";

export function screen(i: Intent) {
  if (i.dispute) return "Kiểm tra";
  if (i.state === "captured") return i.capture?.usd === "18.90" ? "Đã thu" : "Kiểm tra";
  return i.state;
}
