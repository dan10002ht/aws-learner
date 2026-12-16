export type Cycle = { number: number; status: string };
export type Store = {
  active(id: string): boolean;
  orderedCycles(id: string): Cycle[];
  skip(id: string, number: number, reason: string): void;
};
