import { status, total, pause } from "../service/plans.ts";

export function summary(id: number) {
  return { status: status(id), total: total() };
}

export function respond(result: string) {
  return result === "paused" ? 200 : 409;
}

export function submit(id: number) {
  return respond(pause(id));
}

export function quick(id: number) {
  return submit(id);
}
