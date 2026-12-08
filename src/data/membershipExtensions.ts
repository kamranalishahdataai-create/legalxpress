import { planPrice } from "@/lib/holidayPromotions";
// Regular E-2 price is $498; holiday deals charge 50% ($249).
export const E2_MEMBERSHIP_MONTHLY_PRICE = planPrice("e2").current;
export const EXECUTIVE_ADD_ON_DISCOUNT = 25;
export const MEMBERSHIP_ADD_ONS = [
  { slug: "ila-certificate", title: "Independent Legal Advice Certificate" },
  { slug: "process-service", title: "Process Service" },
] as const;
export const ADD_ON_DISCOUNT_NOTE = `Purchase the Executive package and receive ${EXECUTIVE_ADD_ON_DISCOUNT}% off Independent Legal Advice and Process Service add-ons. Available as separately quoted add-ons to any plan; scope, eligibility and fees are confirmed before work begins. Taxes, filing fees and third-party disbursements are extra. The separate 15% first-time benefits remain unchanged; discounts are not combined on the same service.`;
export const E2_MEMBERSHIP_PRICE_NOTE = `E-2 membership: CAD $${E2_MEMBERSHIP_MONTHLY_PRICE}/month + HST · 12-month commitment, billed monthly.`;
export const EB5_MEMBERSHIP_NOTE = "EB-5: call a lawyer for details.";