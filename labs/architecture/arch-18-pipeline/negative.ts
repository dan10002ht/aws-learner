import { quote } from "./core.ts";
import { registry } from "./campaign.ts";

try {
  const result = await quote(100, ["coupon"], registry);
  console.log("Tổng (cent)", result.cents);
} catch (error) {
  if (!(error instanceof Error)) throw error;
  console.log(error.message);
}
