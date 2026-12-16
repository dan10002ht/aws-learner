type Delay = (failures: number) => number;
export const daily: Delay = () => 24;
export const doubling: Delay = failures => 12 * 2 ** (failures - 1);

export function nextHour(now: number, failures: number, delay: Delay) {
  return now + delay(failures);
}
