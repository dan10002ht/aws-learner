import type { Snapshot, Subscription } from "../domain/subscription.ts";

export type Plan = { id: string; name: string; price_cents: number; interval_days: number };
export type Catalog = { plan(id: string): Plan | undefined };
export type SubscriptionRepository = {
  get(id: string): Subscription | undefined;
  save(sub: Subscription): void;
};
export class Conflict extends Error {}
export type Administration = {
  list(): (Pick<Snapshot, "id" | "customer_email" | "status" | "quantity" | "discount_percent"> &
    { price_cents: number; nextDue: string | null })[];
};
export type Schedule = SubscriptionRepository & Catalog & {
  dueCycles(today: string): { id: string; number: number }[];
};
export type CollectPayment = (token: string, cents: number, key: string) => Promise<{ ok: boolean }>;
export type Notify = (email: string, subject: string) => Promise<void>;
export type Deliver = (id: string, number: number) => void | Promise<void>;
