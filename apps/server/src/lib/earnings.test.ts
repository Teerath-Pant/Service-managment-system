import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { splitEarning } from "./earnings";

const total = (s: ReturnType<typeof splitEarning>) =>
  (
    Number(s.partnerAmount) * 100 +
    Number(s.platformRoyalty) * 100 +
    Number(s.franchiseAmount) * 100
  ) / 100;

describe("splitEarning", () => {
  it("gives the partner share first, then our royalty on the franchise earning", () => {
    const s = splitEarning({ gross: "1000", partnerSharePercentage: "70", royaltyPercentage: "20" });
    assert.deepEqual(s, { partnerAmount: "700.00", platformRoyalty: "60.00", franchiseAmount: "240.00" });
  });

  it("always adds up to the gross, to the paisa", () => {
    for (const gross of ["99.99", "1.01", "1234.57", "0.05", "10000.01"]) {
      for (const share of ["80", "66.67", "33.33", "0", "100"]) {
        for (const royalty of ["0", "17.5", "33.33", "100"]) {
          const s = splitEarning({ gross, partnerSharePercentage: share, royaltyPercentage: royalty });
          assert.equal(total(s).toFixed(2), Number(gross).toFixed(2), `${gross} ${share} ${royalty}`);
          for (const part of Object.values(s)) assert.ok(Number(part) >= 0);
        }
      }
    }
  });

  it("zero royalty leaves the whole franchise earning with the franchise", () => {
    const s = splitEarning({ gross: "500", partnerSharePercentage: "80", royaltyPercentage: "0" });
    assert.deepEqual(s, { partnerAmount: "400.00", platformRoyalty: "0.00", franchiseAmount: "100.00" });
  });

  it("rejects bad percentages", () => {
    assert.throws(() => splitEarning({ gross: "100", partnerSharePercentage: "101", royaltyPercentage: "0" }));
    assert.throws(() => splitEarning({ gross: "100", partnerSharePercentage: "50", royaltyPercentage: "-1" }));
    assert.throws(() => splitEarning({ gross: "-5", partnerSharePercentage: "50", royaltyPercentage: "0" }));
  });
});
