import type { Calendar } from "../schedule/api.ts";

export function recipients(calendar: Pick<Calendar, "active">) {
  return calendar.active().map(({ id, customer, slot }) => ({ id, customer, slot }));
}
