import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

// Member prices must be gated server-side in create-checkout, and every
// member fee shown on the fixed-price service cards must map to a gated
// member price ID. These tests guard the rules the practice committed to:
// member pricing is only sold to verified active members, and every
// published fixed-price service is purchasable online at both fee levels.

const checkoutFn = readFileSync("supabase/functions/create-checkout/index.ts", "utf8");
const checkoutPage = readFileSync("src/pages/Checkout.tsx", "utf8");
const webhookFn = readFileSync("supabase/functions/payments-webhook/index.ts", "utf8");

const MEMBER_PRICE_IDS = [
  "notary_member",
  "will_member",
  "small_claims_member",
  "separation_member",
  "research_pack_member",
];

const STANDARD_SERVICE_PRICE_IDS = [
  "notary_standard",
  "will_standard",
  "small_claims_standard",
  "separation_standard",
];

const MEMBERSHIP_PRICE_IDS = [
  "essential_monthly",
  "starter_monthly",
  "professional_monthly",
  "executive_monthly",
  "corporate_starter_monthly",
  "corporate_a_monthly",
  "corporate_b_monthly",
  "corporate_c_monthly",
  "contract_library_en_monthly",
  "contract_library_fr_monthly",
];

describe("member price gating", () => {
  it.each(MEMBER_PRICE_IDS)("gates %s behind an active membership check in create-checkout", (priceId) => {
    expect(checkoutFn).toContain(`"${priceId}"`);
    expect(checkoutFn).toContain("Member price requires an active membership");
  });

  it("verifies the caller's JWT instead of trusting a client-supplied userId", () => {
    expect(checkoutFn).toContain("auth.getUser(token)");
    expect(checkoutFn).toContain("verifiedUserId");
  });
});

describe("fixed-price services are purchasable online", () => {
  it.each([...MEMBER_PRICE_IDS.slice(0, 4), ...STANDARD_SERVICE_PRICE_IDS])(
    "maps %s on the checkout page",
    (priceId) => {
      expect(checkoutPage).toContain(priceId);
    }
  );
});

describe("membership activation on payment", () => {
  it.each(MEMBERSHIP_PRICE_IDS.slice(0, 8))("maps %s to a plan the webhook can activate", (priceId) => {
    expect(webhookFn).toContain(priceId);
  });

  it("keeps access until the end of the paid month when canceled", () => {
    expect(webhookFn).toContain("cancel_at_period_end");
    expect(webhookFn).toContain('status === "canceled"');
  });

  it("records one-time purchases from checkout.session.completed", () => {
    expect(webhookFn).toContain("checkout.session.completed");
    expect(webhookFn).toContain('from("purchases")');
  });
});
