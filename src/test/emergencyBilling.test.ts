import { describe, it, expect } from "vitest";
import { emergencyCharge } from "@/lib/liveConsult";
const t0 = "2026-11-02T10:00:00Z";
const at = (m: number) => new Date(Date.parse(t0) + m * 60000).toISOString();
describe("emergency billing", () => {
  it("bills nothing before the free window ends", () => expect(emergencyCharge(null, at(30)).charge).toBe(0));
  it("bills $6.25 per started 10-minute increment", () => {
    expect(emergencyCharge(t0, at(10)).charge).toBe(6.25);
    expect(emergencyCharge(t0, at(11)).charge).toBe(12.5);
  });
  it("deducts from the $300 deposit and returns the rest", () => {
    const r = emergencyCharge(t0, at(25));
    expect(r.fromDeposit).toBe(18.75);
    expect(r.refund).toBe(281.25);
  });
});
