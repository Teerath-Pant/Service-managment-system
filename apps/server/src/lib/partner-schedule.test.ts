import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { dayLabel, weekdayInIndia } from "./partner-schedule";

describe("weekdayInIndia", () => {
  it("uses the Indian calendar day, not the UTC one", () => {
    // Mon 21 Dec 2026, 10:50 UTC = 16:20 IST.
    assert.equal(weekdayInIndia(new Date("2026-12-21T10:50:00Z")), "monday");
    // 18:29:59 UTC = 23:59:59 IST, still Monday.
    assert.equal(weekdayInIndia(new Date("2026-12-21T18:29:59Z")), "monday");
    // 18:30:00 UTC = 00:00:00 IST on Tuesday.
    assert.equal(weekdayInIndia(new Date("2026-12-21T18:30:00Z")), "tuesday");
    // 00:30 IST Tuesday is still Monday in UTC (19:00).
    assert.equal(weekdayInIndia(new Date("2026-12-21T19:00:00Z")), "tuesday");
  });

  it("covers every day of the week, Sunday included", () => {
    const week = [
      ["2026-12-21T06:00:00Z", "monday"],
      ["2026-12-22T06:00:00Z", "tuesday"],
      ["2026-12-23T06:00:00Z", "wednesday"],
      ["2026-12-24T06:00:00Z", "thursday"],
      ["2026-12-25T06:00:00Z", "friday"],
      ["2026-12-26T06:00:00Z", "saturday"],
      ["2026-12-27T06:00:00Z", "sunday"],
    ] as const;
    for (const [iso, expected] of week) {
      assert.equal(weekdayInIndia(new Date(iso)), expected, iso);
    }
    // Saturday 18:30 UTC is already Sunday morning in India.
    assert.equal(weekdayInIndia(new Date("2026-12-26T18:30:00Z")), "sunday");
  });
});

describe("dayLabel", () => {
  it("capitalises the weekday", () => {
    assert.equal(dayLabel("tuesday"), "Tuesday");
  });
});
