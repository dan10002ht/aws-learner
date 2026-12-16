import { collect } from "./billing.ts";

export async function job(id: string, number: number) {
  return collect({ id, number });
}

export async function admin(id: string, number: number) {
  return collect({ id, number });
}
