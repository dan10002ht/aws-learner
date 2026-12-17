import assert from "node:assert/strict";

type Lookup = (id: string, cycle: number) => Record<string, unknown> | null;

export const expectations = {
  old(lookup: Lookup) {
    assert.equal(lookup("S7", 2)?.status, "preparing", "S7/2 cần status=preparing");
    assert.equal(lookup("S7", 3), null);
  },
  new(lookup: Lookup) {
    assert.equal(lookup("S7", 2)?.state, "preparing", "S7/2 cần state=preparing");
    assert.equal(lookup("S7", 3), null);
  },
};
