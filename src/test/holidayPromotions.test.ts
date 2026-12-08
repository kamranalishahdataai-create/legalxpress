import { describe, expect, it } from "vitest";
import { holidayDiscountApplies, PREPAID_SERVICE_PRICE_IDS, activeHolidayPromotion, holidayPrice, membershipPriceKey, planPrice, MEMBERSHIP_REGULAR_PRICES } from "@/lib/holidayPromotions";

// Noon Toronto time on the given date.
const at = (d: string) => new Date(`${d}T17:00:00Z`);

describe("holiday membership promotions", () => {
  it("doubles regular membership prices", () => {
    expect(MEMBERSHIP_REGULAR_PRICES.essential).toBe(9.98);
    expect(MEMBERSHIP_REGULAR_PRICES.executive).toBe(29.98);
    expect(MEMBERSHIP_REGULAR_PRICES["corporate-c"]).toBe(1998);
  });
  it("charges 50% off during a holiday deal", () => {
    expect(holidayPrice(9.98)).toBe(4.99);
    expect(planPrice("essential", at("2026-12-25")).current).toBe(4.99);
  });
  it("charges the regular price outside holiday deals", () => {
    expect(activeHolidayPromotion(at("2026-03-10"))).toBeNull();
    expect(planPrice("essential", at("2026-03-10")).current).toBe(9.98);
    expect(membershipPriceKey("essential", at("2026-03-10"))).toBe("essential_regular_monthly");
  });
  it("covers Black Friday to Cyber Monday, Christmas and Canada Day", () => {
    expect(activeHolidayPromotion(at("2026-11-27"))?.id).toBe("black-friday");
    expect(activeHolidayPromotion(at("2026-11-30"))?.id).toBe("black-friday");
    expect(activeHolidayPromotion(at("2026-12-01"))).toBeNull();
    expect(activeHolidayPromotion(at("2026-12-26"))?.id).toBe("christmas");
    expect(activeHolidayPromotion(at("2026-07-01"))?.id).toBe("canada-day");
    expect(membershipPriceKey("essential", at("2026-07-01"))).toBe("essential_monthly");
  });
  it("returns to the regular price after a deal and back to 50% off at the next one", () => {
    expect(membershipPriceKey("essential", at("2026-11-30"))).toBe("essential_monthly");
    expect(membershipPriceKey("essential", at("2026-12-01"))).toBe("essential_regular_monthly");
    expect(planPrice("essential", at("2026-12-23")).current).toBe(9.98);
    expect(membershipPriceKey("essential", at("2026-12-24"))).toBe("essential_monthly");
    expect(planPrice("essential", at("2026-12-27")).current).toBe(9.98);
  });
  it("gives the Contract Library, research packs and prepaid services 50% off only during a deal", () => {
    for (const id of ["contract_library_en_monthly", "research_pack_standard", "research_pack_member", "will_standard", "separation_member"]) {
      expect(holidayDiscountApplies(id, at("2026-12-25"))).toBe(true);
      expect(holidayDiscountApplies(id, at("2026-12-01"))).toBe(false);
    }
  });
  it("holds prepaid legal services for lawyer acceptance, but not research packs or the library", () => {
    expect(PREPAID_SERVICE_PRICE_IDS.has("small_claims_standard")).toBe(true);
    expect(PREPAID_SERVICE_PRICE_IDS.has("research_pack_standard")).toBe(false);
    expect(PREPAID_SERVICE_PRICE_IDS.has("contract_library_en_monthly")).toBe(false);
  });
  it("finds moving holidays: Thanksgiving 2026 is October 12, Good Friday April 3", () => {
    expect(activeHolidayPromotion(at("2026-10-12"))?.id).toBe("thanksgiving");
    expect(activeHolidayPromotion(at("2026-04-03"))?.id).toBe("easter");
  });
});
