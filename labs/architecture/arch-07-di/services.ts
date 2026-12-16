import type { Gateway, Mailer } from "./after.ts";

export const calls: string[] = [];
export const outbox: string[] = [];

export const alpha: Gateway = async (token, cents) => {
  calls.push("alpha/" + cents);
  if (token === "card_declined") return { ok: false };
  return { ok: true };
};

export const beta: Gateway = async (token, cents) => {
  calls.push("beta/" + cents);
  if (token === "card_declined") return { ok: false };
  return { ok: cents > 0 };
};

export const mail: Mailer = async (to, subject) => {
  outbox.push(to + " / " + subject);
};
