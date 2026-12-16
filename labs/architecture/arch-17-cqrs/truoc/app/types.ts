export type Plan = { id: string; name: string; price: number; interval_days: number };
export type Subscription = {
  id: string;
  customer_email: string;
  plan_id: string;
  quantity: number;
  discount_percent: number;
  status: string;
  card_token: string;
  failed_count: number;
};
export type Cycle = {
  subscription_id: string;
  number: number;
  due_date: string;
  status: string;
  amount: number | null;
};
