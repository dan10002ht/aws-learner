export type Subscription = {
  id: string;
  status: "active" | "past_due";
  failures: number;
  cents: number;
  address: string;
  bags: number;
};
