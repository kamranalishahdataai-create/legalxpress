import { describe, it, expect } from "vitest";
import { PERSONAL_PLAN_FEATURES as PF, EXECUTIVE_FIRST_TIME_DISCOUNT } from "../data/personalPlans";
const has = (a: readonly string[], re: RegExp) => a.some((t) => re.test(t));
describe("personal plans", () => {
  it("Essential excludes small claims and marriage contracts", () => {
    expect(has(PF.essential, /small claims|marriage/i)).toBe(false);
  });
  it("Starter includes small claims and marriage contracts", () => {
    expect(has(PF.starter, /small claims/i)).toBe(true);
    expect(has(PF.starter, /marriage/i)).toBe(true);
  });
  it("Professional includes unlimited research and contract library", () => {
    expect(has(PF.professional, /unlimited case law research/i)).toBe(true);
    expect(has(PF.professional, /unlimited contract library/i)).toBe(true);
  });
  it("Executive gets 15% first-time discounts on services and affiliates", () => {
    expect(EXECUTIVE_FIRST_TIME_DISCOUNT).toBe(15);
    expect(has(PF.executive, /outside your package/i)).toBe(true);
    expect(has(PF.executive, /affiliates/i)).toBe(true);
  });
});
