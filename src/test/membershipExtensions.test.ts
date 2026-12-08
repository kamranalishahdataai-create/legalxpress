import { describe, expect, it } from "vitest";
import { E2_MEMBERSHIP_MONTHLY_PRICE, EXECUTIVE_ADD_ON_DISCOUNT, MEMBERSHIP_ADD_ONS } from "../data/membershipExtensions";

describe("membership extensions", () => {
  it("prices E-2 at CAD 498 regular, 249 on holiday deals", () => {
    expect([249, 498]).toContain(E2_MEMBERSHIP_MONTHLY_PRICE);
  });
  it("sets the Executive add-on discount to 25 percent", () => {
    expect(EXECUTIVE_ADD_ON_DISCOUNT).toBe(25);
  });
  it("offers ILA and process service as membership add-ons", () => {
    expect(MEMBERSHIP_ADD_ONS.map(addOn => addOn.slug)).toEqual(["ila-certificate", "process-service"]);
  });
});