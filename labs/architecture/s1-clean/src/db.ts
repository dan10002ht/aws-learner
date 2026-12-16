import { DatabaseSync } from "node:sqlite";

export const db = new DatabaseSync(process.env.DB_FILE ?? ":memory:");

db.exec(`
  CREATE TABLE IF NOT EXISTS plans (
    id TEXT PRIMARY KEY, name TEXT, price REAL, interval_days INTEGER
  );
  CREATE TABLE IF NOT EXISTS subscriptions (
    id TEXT PRIMARY KEY, customer_email TEXT, plan_id TEXT, quantity INTEGER,
    discount_percent REAL, status TEXT, card_token TEXT, failed_count INTEGER DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS cycles (
    subscription_id TEXT, number INTEGER, due_date TEXT, status TEXT, amount REAL,
    PRIMARY KEY (subscription_id, number)
  );
  CREATE TABLE IF NOT EXISTS deliveries (
    id INTEGER PRIMARY KEY, subscription_id TEXT, cycle_number INTEGER, status TEXT
  );
  INSERT OR IGNORE INTO plans VALUES ('weekly', 'Mỗi tuần', 18.9, 7), ('monthly', 'Mỗi tháng', 64.5, 30);
`);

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
