import { HolidayCheckoutNote } from "@/components/membership/HolidayCheckoutNote";
import { PriceNotice } from "@/components/legal/PracticeNotice";
import { BILLING_SHORT, BILLING_NOTE } from "@/data/billingTerms";
import { PROFESSIONAL_REPORTS_PER_MONTH } from "@/data/caseResearch";
import { PERSONAL_PLAN_FEATURES as PF } from "@/data/personalPlans";
import { useSearchParams, Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Check, Sparkles, LogIn } from "lucide-react";
import { LegalDisclaimer } from "@/components/legal/LegalDisclaimer";
import { useAuth } from "@/hooks/useAuth";
import { useMembership } from "@/hooks/useMembership";
import { StripeEmbeddedCheckout } from "@/components/StripeEmbeddedCheckout";
import { planPrice, formatCad, activeHolidayPromotion, HOLIDAY_DISCOUNT_PERCENT } from "@/lib/holidayPromotions";
import { featuredServices } from "@/data/featuredServices";

// Fixed-price legal services, sold online per the published scope. The
// member price is verified server-side against an active membership.
const SERVICE_PRICE_IDS: Record<string, { standard: string; member: string }> = {
  notary: { standard: "notary_standard", member: "notary_member" },
  will: { standard: "will_standard", member: "will_member" },
  "small-claims": { standard: "small_claims_standard", member: "small_claims_member" },
  "separation-prenup": { standard: "separation_standard", member: "separation_member" },
};

const priceLabel = (k: string) => formatCad(planPrice(k).current);

interface PlanInfo {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  priceId: string;
}

const plans: Record<string, PlanInfo> = {
  contracts: {
    name: "Contract Library",
    price: priceLabel("essential"),
    period: "/mo",
    description: "Template subscription only — not a legal-service membership",
    features: [
      "Download any contract template",
      "Downloads subject to fair use",
      "Canadian templates; suitability differs by province and situation",
      "Month-to-month · cancel whenever",
    ],
    priceId: "contract_library_en_monthly",
  },
  essential: {
    name: "Essential Bundle",
    price: "$4.99",
    period: "/mo · 12-month term",
    description: "Discounts on core legal services — yearly membership",
    features: [...PF.essential, BILLING_SHORT],
    priceId: "essential_monthly",
  },
  starter: {
    name: "Starter Bundle",
    price: priceLabel("starter"),
    period: "/mo · 12-month term",
    description: "Essential legal tools — yearly membership",
    features: [...PF.starter, BILLING_SHORT],
    priceId: "starter_monthly",
  },
  professional: {
    name: "Professional Bundle",
    price: priceLabel("professional"),
    period: "/mo · 12-month term",
    description: "Member services and tools — yearly membership",
    features: [...PF.professional, BILLING_SHORT],
    priceId: "professional_monthly",
  },
  business: {
    name: "Executive Bundle",
    price: priceLabel("executive"),
    period: "/mo · 12-month term",
    description: "Complete legal toolkit — yearly membership",
    features: [...PF.executive, BILLING_SHORT],
    priceId: "executive_monthly",
  },
  "corporate-starter": {
    name: "Business Starter — Sole Proprietors",
    price: priceLabel("corporate-starter"),
    period: "/mo · 12-month term",
    description: "Starter business membership for freelancers and sole proprietors",
    features: [
      "Sole proprietorship / business name registration",
      "Renewal reminders & filing support",
      "3 lawyer letters or calls per year",
      "3 document reviews per year (up to 15 pages)",
      "Contract Library access",
      BILLING_SHORT,
    ],
    priceId: "corporate_starter_monthly",
  },
  "corporate-a": {
    name: "Corporate Package A — Business Formation",
    price: priceLabel("corporate-a"),
    period: "/mo · 12-month term",
    description: "Business formation membership — from incorporation to an up-to-date minute book",
    features: [
      "Federal or Ontario incorporation",
      "Annual return filing & minute book upkeep",
      "Unlimited director, officer & address changes",
      "Shareholder agreement drafting",
      "10 lawyer letters or calls per year",
      "10 document reviews per year (up to 20 pages)",
      BILLING_SHORT,
    ],
    priceId: "corporate_a_monthly",
  },
  "corporate-b": {
    name: "Corporate Package B — Procurement Law",
    price: priceLabel("corporate-b"),
    period: "/mo · 12-month term",
    description: "Government contracting membership — RFPs, bids and public-sector contracts",
    features: [
      "RFP / bid response review",
      "Bid protests, appeals & debriefings",
      "Government contract negotiation & compliance review",
      "20 lawyer letters or calls per year",
      "20 document reviews per year (up to 25 pages)",
      BILLING_SHORT,
    ],
    priceId: "corporate_b_monthly",
  },
  "corporate-c": {
    name: "Corporate Package C — Litigation & Disputes",
    price: priceLabel("corporate-c"),
    period: "/mo · 12-month term",
    description: "Corporate litigation membership — disputes, claims and commercial matters",
    features: [
      "Commercial dispute assessment",
      "Contract breach & shareholder dispute support",
      "Mediation & settlement negotiation",
      "40 lawyer letters or calls per year",
      "40 document reviews per year (up to 25 pages)",
      "15 collection letters per month",
      BILLING_SHORT,
    ],
    priceId: "corporate_c_monthly",
  },
};

// The Contract Library subscription is billed per month; memberships are
// 12-month commitments billed monthly, so the term note only shows there.
const MONTH_TO_MONTH = ["contracts"];

const Checkout = () => {
  const [searchParams] = useSearchParams();
  const { user, loading } = useAuth();
  const { isMember, loading: membershipLoading } = useMembership();

  const serviceId = searchParams.get("service");
  const service = serviceId ? featuredServices.find((s) => s.id === serviceId) : undefined;
  const servicePrices = serviceId ? SERVICE_PRICE_IDS[serviceId] : undefined;

  const bundleKey = searchParams.get("bundle");
  const planParam = searchParams.get("plan");
  const langParam = searchParams.get("lang");
  const requestedKey = bundleKey || planParam || "contracts";
  const selectedKey = requestedKey === "executive" ? "business" : requestedKey;
  const basePlan = plans[selectedKey] || plans.contracts;
  const plan =
    selectedKey === "contracts" && langParam === "fr"
      ? {
          ...basePlan,
          name: "Contract Library — Français (French)",
          price: "$5.99",
          priceId: "contract_library_fr_monthly",
          features: [...basePlan.features, "French-language templates (+$1/mo)"],
        }
      : basePlan;

  const returnUrl = `${window.location.origin}/checkout/return?session_id={CHECKOUT_SESSION_ID}`;

  // One-time fixed-price legal services (notary, will, small claims,
  // separation). Members pay the member fee; everyone else the standard fee.
  if (service && servicePrices) {
    const memberPrice = isMember && user;
    const priceId = memberPrice ? servicePrices.member : servicePrices.standard;
    const fee = memberPrice ? service.memberFee : service.nonMemberFee;
    return (
      <Layout>
        <div className="pt-32 pb-20 min-h-screen bg-gradient-to-b from-background to-muted/20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
            <div className="mb-8">
              <h1 className="font-display text-3xl md:text-4xl text-foreground mb-2">{service.title}</h1>
              <p className="text-muted-foreground">One-time payment for the published scope below.</p>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="h-fit">
                <CardHeader>
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="h-5 w-5 text-secondary" />
                    <CardTitle className="font-display">{service.title}</CardTitle>
                  </div>
                  <CardDescription className="font-body">
                    {memberPrice ? "Member fee — your active membership applies." : "Non-member fee. Members pay less — compare plans."}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="flex items-baseline gap-1">
                    <span className="font-display text-4xl font-bold text-foreground">${fee}</span>
                    <span className="text-muted-foreground font-body">+ HST{service.id === "notary" ? " / document" : ""}</span>
                  </div>
                  <Separator />
                  <p className="text-sm font-body text-muted-foreground">{service.scope}</p>
                  <p className="text-xs leading-relaxed text-muted-foreground">{service.exclusion}</p>
                  <Separator />
                  <HolidayCheckoutNote />
                  <p className="text-xs leading-relaxed text-muted-foreground">Your card is only held at payment. It is charged when a roster lawyer accepts the work; if no lawyer accepts, the hold is released and you are not charged.</p>
                  <PriceNotice />
                  {!memberPrice && (
                    <Button variant="link" className="px-0" asChild>
                      <Link to="/subscriptions">Compare member plans</Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="font-display">Payment</CardTitle>
                  <CardDescription className="font-body">
                    Secure card payment. Each legal service is opened as a separate matter after a conflicts check and is confirmed in writing.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {loading || membershipLoading ? null : (
                    <StripeEmbeddedCheckout
                      priceId={priceId}
                      quantity={1}
                      customerEmail={user?.email ?? undefined}
                      userId={user?.id}
                      returnUrl={returnUrl}
                    />
                  )}
                </CardContent>
              </Card>
            </div>
            <LegalDisclaimer context="membership" className="mt-8" />
          </div>
        </div>
      </Layout>
    );
  }

  const currentUrl = `/checkout?${bundleKey ? `bundle=${bundleKey}` : `plan=${planParam ?? "contracts"}`}${langParam ? `&lang=${langParam}` : ""}`;

  return (
    <Layout>
      <div className="pt-32 pb-20 min-h-screen bg-gradient-to-b from-background to-muted/20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <div className="mb-8">
            <h1 className="font-display text-3xl md:text-4xl text-foreground mb-2">Complete your membership</h1>
            <p className="text-muted-foreground">{plan.name}</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {/* Order Summary */}
            <Card className="h-fit">
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="h-5 w-5 text-secondary" />
                  <CardTitle className="font-display">{plan.name}</CardTitle>
                </div>
                <CardDescription className="font-body">{plan.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-4xl font-bold text-foreground">{plan.price}</span>
                  <span className="text-muted-foreground font-body">{plan.period}</span>
                </div>
                <Separator />
                <ul className="space-y-3">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-secondary shrink-0 mt-0.5" />
                      <span className="text-sm font-body text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Separator />
                <PriceNotice />
                <div className="flex justify-between items-center">
                  <span className="font-body text-muted-foreground">Monthly subscription fee (HST extra)</span>
                  <span className="font-display text-xl font-bold">{plan.price}</span>
                </div>
                {selectedKey !== "contracts" && activeHolidayPromotion() && (
                  <p className="text-sm text-center font-semibold text-secondary font-body">
                    {activeHolidayPromotion()!.name} deal: {HOLIDAY_DISCOUNT_PERCENT}% off the regular {formatCad(planPrice(selectedKey === "business" ? "executive" : selectedKey).regular)}/mo, for your full 12-month term.
                  </p>
                )}
                {selectedKey === "contracts" && <HolidayCheckoutNote firstMonth />}
                {plan.period.includes("/mo") && !MONTH_TO_MONTH.includes(selectedKey) && (
                  <p className="text-xs text-center text-muted-foreground font-body">{BILLING_NOTE}</p>
                )}
              </CardContent>
            </Card>

            {/* Payment */}
            <Card>
              <CardHeader>
                <CardTitle className="font-display">Payment</CardTitle>
                <CardDescription className="font-body">
                  Secure card payment. Your membership activates when the payment completes.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? null : !user ? (
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground font-body">
                      Sign in (or create a free account) so your membership and receipts are attached to you.
                    </p>
                    <Button className="w-full" asChild>
                      <Link to={`/login?redirect=${encodeURIComponent(currentUrl)}`}>
                        <LogIn className="h-4 w-4 mr-2" /> Sign in to continue
                      </Link>
                    </Button>
                  </div>
                ) : (
                  <StripeEmbeddedCheckout
                    priceId={selectedKey === "contracts" ? plan.priceId : `plan:${selectedKey === "business" ? "executive" : selectedKey}`}
                    quantity={1}
                    customerEmail={user.email ?? undefined}
                    userId={user.id}
                    returnUrl={returnUrl}
                  />
                )}
              </CardContent>
            </Card>
          </div>
          {selectedKey !== "contracts" && <LegalDisclaimer context="membership" className="mt-8" />}
        </div>
      </div>
    </Layout>
  );
};

export default Checkout;
