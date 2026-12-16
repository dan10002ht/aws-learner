import { A, B, Refused, Timeout } from "../gates.ts";

export type Charge = (token: string, cents: number) => Promise<"paid" | "declined">;

export function adaptA(gate: A): Charge {
  return async (token, cents) => {
    const reply = await gate.debit({ token, cents });
    return reply.ok ? "paid" : "declined";
  };
}

export function decimal(cents: number) {
  return Math.floor(cents / 100) + "." + String(cents % 100).padStart(2, "0");
}

export function adaptB(gate: B): Charge {
  return async (token, cents) => {
    try {
      await gate.collect(token, decimal(cents));
      return "paid";
    } catch (error) {
      if (error instanceof Refused) return "declined";
      throw error;
    }
  };
}

export function retry(charge: Charge): Charge {
  return async (token, cents) => {
    try {
      return await charge(token, cents);
    } catch (error) {
      if (!(error instanceof Timeout)) throw error;
      return charge(token, cents);
    }
  };
}
