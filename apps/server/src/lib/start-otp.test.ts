import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { START_OTP_LENGTH, START_OTP_MAX_ATTEMPTS } from "@repo/shared/start-otp";

import { generateStartCode, judgeStartCode, pickStartCode } from "./start-otp";
import type { StartCodeRow } from "./start-otp";

const now = new Date("2026-12-21T10:00:00Z");
const inMinutes = (minutes: number) => new Date(now.getTime() + minutes * 60_000);

const row = (patch: Partial<StartCodeRow> = {}): StartCodeRow => ({
  code: "004217",
  expiresAt: inMinutes(30),
  attempts: 0,
  verifiedAt: null,
  ...patch,
});

describe("generateStartCode", () => {
  it("is always exactly the right number of digits", () => {
    for (let i = 0; i < 2000; i++) {
      assert.match(generateStartCode(), new RegExp(String.raw`^\d{${START_OTP_LENGTH}}$`));
    }
  });

  it("is not the same code every time", () => {
    const codes = new Set(Array.from({ length: 50 }, () => generateStartCode()));
    assert.ok(codes.size > 40);
  });
});

describe("pickStartCode", () => {
  it("uses the dummy code from the env when one is set", () => {
    assert.equal(pickStartCode("123456"), "123456");
    assert.equal(pickStartCode("000000"), "000000");
  });

  it("is random when no dummy code is set", () => {
    assert.match(pickStartCode(undefined), /^\d{6}$/);
    assert.match(pickStartCode(""), /^\d{6}$/);
  });
});

describe("judgeStartCode", () => {
  it("accepts the right code, leading zeros included", () => {
    assert.deepEqual(judgeStartCode(row(), "004217", now), { verdict: "ok" });
  });

  it("rejects a wrong code", () => {
    assert.deepEqual(judgeStartCode(row(), "004218", now), { verdict: "wrong" });
    assert.deepEqual(judgeStartCode(row(), "4217", now), { verdict: "wrong" });
    assert.deepEqual(judgeStartCode(row(), "", now), { verdict: "wrong" });
  });

  it("says missing when there is no code or it was already used", () => {
    assert.deepEqual(judgeStartCode(undefined, "004217", now), { verdict: "missing" });
    assert.deepEqual(judgeStartCode(row({ verifiedAt: now }), "004217", now), { verdict: "missing" });
  });

  it("expires exactly at expiresAt", () => {
    assert.deepEqual(judgeStartCode(row({ expiresAt: inMinutes(1) }), "004217", now), { verdict: "ok" });
    assert.deepEqual(judgeStartCode(row({ expiresAt: now }), "004217", now), { verdict: "expired" });
    assert.deepEqual(judgeStartCode(row({ expiresAt: inMinutes(-5) }), "004217", now), { verdict: "expired" });
  });

  it("locks after too many wrong guesses, even for the right code", () => {
    const locked = row({ attempts: START_OTP_MAX_ATTEMPTS });
    assert.deepEqual(judgeStartCode(locked, "004217", now), { verdict: "locked" });
    assert.deepEqual(judgeStartCode(locked, "000000", now), { verdict: "locked" });
    const lastTry = row({ attempts: START_OTP_MAX_ATTEMPTS - 1 });
    assert.deepEqual(judgeStartCode(lastTry, "004217", now), { verdict: "ok" });
  });

  it("checks expiry before the attempt limit", () => {
    const both = row({ attempts: START_OTP_MAX_ATTEMPTS, expiresAt: inMinutes(-1) });
    assert.deepEqual(judgeStartCode(both, "004217", now), { verdict: "expired" });
  });
});
