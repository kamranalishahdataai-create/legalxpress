import { describe, it, expect } from "vitest";
import { freeAllowance, billableMinutes, isOnline } from "@/lib/liveConsult";

const start = "2026-11-01T10:00:00Z";
const at = (min: number) => new Date(start).getTime() + min * 60000;

describe("live consult free allowance", () => {
  it("allows 2 free questions then requires payment", () => {
    expect(freeAllowance({ startedAt: start, questionsAsked: 1, isEmergency: false, now: at(1) }).mustPay).toBe(false);
    expect(freeAllowance({ startedAt: start, questionsAsked: 2, isEmergency: false, now: at(1) }).mustPay).toBe(true);
  });
  it("requires payment after 15 minutes", () => {
    expect(freeAllowance({ startedAt: start, questionsAsked: 1, isEmergency: false, now: at(14) }).mustPay).toBe(false);
    expect(freeAllowance({ startedAt: start, questionsAsked: 1, isEmergency: false, now: at(15) }).mustPay).toBe(true);
  });
  it("emergency continues past 15 minutes as overtime", () => {
    const a = freeAllowance({ startedAt: start, questionsAsked: 5, isEmergency: true, now: at(20) });
    expect(a.mustPay).toBe(false);
    expect(a.overtime).toBe(true);
  });
  it("bills only minutes past 15, rounded up", () => {
    expect(billableMinutes(start, new Date(at(15)).toISOString())).toBe(0);
    expect(billableMinutes(start, new Date(at(22.2)).toISOString())).toBe(8);
  });
  it("treats stale pings as offline", () => {
    const p = { lawyer_id: "x", display_name: "", practice_areas: [], is_affiliate: false, is_available: true, channels: ["text"], last_seen: start };
    expect(isOnline(p, at(1))).toBe(true);
    expect(isOnline(p, at(3))).toBe(false);
  });
});

import { EMERGENCY_DEPOSIT } from "@/lib/liveConsult";
describe("emergency deposit", () => {
  it("is $300 before HST", () => { expect(EMERGENCY_DEPOSIT).toBe(300); });
});
