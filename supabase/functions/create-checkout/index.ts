import { createClient } from "npm:@supabase/supabase-js@2";
import { type StripeEnv, createStripeClient } from "../_shared/stripe.ts";
import { MEMBERSHIP_PRICE_KEYS, membershipPriceKey, holidayDiscountApplies, activeHolidayPromotion, PREPAID_SERVICE_PRICE_IDS, HOLIDAY_DISCOUNT_PERCENT } from "../_shared/holidayPromotions.ts";

const HOLIDAY_COUPON_ID = "holiday_50_once";
async function holidayCoupon(stripe: ReturnType<typeof createStripeClient>): Promise<string> {
  try {
    return (await stripe.coupons.retrieve(HOLIDAY_COUPON_ID)).id;
  } catch {
    const c = await stripe.coupons.create({ id: HOLIDAY_COUPON_ID, percent_off: HOLIDAY_DISCOUNT_PERCENT, duration: "once", name: "Holiday deal 50% off" });
    return c.id;
  }
}

// Membership price keys may only be chosen by the server (holiday calendar).
const DIRECT_BLOCKED_KEYS = new Set(Object.values(MEMBERSHIP_PRICE_KEYS).flatMap((k) => [k.regular, k.holiday]));

// Prices that are only available to clients with an active membership.
// The signed-in user's membership is verified server-side before checkout.
const MEMBER_PRICE_IDS = new Set([
  "notary_member",
  "will_member",
  "small_claims_member",
  "separation_member",
  "research_pack_member",
]);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Look up an existing Customer by userId metadata (then by email), or
// create one. Putting userId on the Customer object is what makes later
// reads resolvable without depending on Session metadata.
async function resolveOrCreateCustomer(
  stripe: ReturnType<typeof createStripeClient>,
  options: { email?: string; userId?: string },
): Promise<string> {
  if (options.userId && !/^[a-zA-Z0-9_-]+$/.test(options.userId)) {
    throw new Error("Invalid userId");
  }
  if (options.userId) {
    const found = await stripe.customers.search({
      query: `metadata['userId']:'${options.userId}'`,
      limit: 1,
    });
    if (found.data.length) return found.data[0].id;
  }
  if (options.email) {
    const existing = await stripe.customers.list({ email: options.email, limit: 1 });
    if (existing.data.length) {
      const customer = existing.data[0];
      if (options.userId && customer.metadata?.userId !== options.userId) {
        await stripe.customers.update(customer.id, {
          metadata: { ...customer.metadata, userId: options.userId },
        });
      }
      return customer.id;
    }
  }
  const created = await stripe.customers.create({
    ...(options.email && { email: options.email }),
    ...(options.userId && { metadata: { userId: options.userId } }),
  });
  return created.id;
}

async function createCheckoutSession(options: {
  priceId: string;
  quantity?: number;
  customerEmail?: string;
  userId?: string;
  verifiedUserId?: string;
  returnUrl: string;
  environment: StripeEnv;
}) {
  if (!/^[a-zA-Z0-9_-]+$/.test(options.priceId)) throw new Error("Invalid priceId");
  const stripe = createStripeClient(options.environment);

  const prices = await stripe.prices.list({ lookup_keys: [options.priceId] });
  if (!prices.data.length) throw new Error("Price not found");
  const stripePrice = prices.data[0];
  const isRecurring = stripePrice.type === "recurring";

  // Member prices are only sold to signed-in clients whose membership is
  // active. The JWT (not the client-supplied userId) is the source of truth.
  if (MEMBER_PRICE_IDS.has(options.priceId)) {
    if (!options.verifiedUserId) {
      throw new Error("Member price requires an active membership");
    }
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    const { data: membership } = await admin
      .from("memberships")
      .select("is_active")
      .eq("user_id", options.verifiedUserId)
      .eq("is_active", true)
      .maybeSingle();
    if (!membership) throw new Error("Member price requires an active membership");
  }

  const effectiveUserId = options.verifiedUserId || options.userId;

  const customerId = (options.customerEmail || effectiveUserId)
    ? await resolveOrCreateCustomer(stripe, {
        email: options.customerEmail,
        userId: effectiveUserId,
      })
    : undefined;

  let productDescription: string | undefined;
  if (!isRecurring) {
    const productId = typeof stripePrice.product === "string"
      ? stripePrice.product
      : stripePrice.product.id;
    const product = await stripe.products.retrieve(productId);
    productDescription = product.name;
  }

  const promo = activeHolidayPromotion();
  const discounted = holidayDiscountApplies(options.priceId);
  const isPrepaidService = PREPAID_SERVICE_PRICE_IDS.has(options.priceId);
  const discounts = discounted ? [{ coupon: await holidayCoupon(stripe) }] : undefined;
  const extraMeta = {
    priceId: options.priceId,
    ...(discounted && promo && { holidayPromotion: promo.id }),
    ...(isPrepaidService && { prepaidService: "true" }),
  };

  const baseParams = {
    line_items: [{ price: stripePrice.id, quantity: options.quantity || 1 }],
    mode: (isRecurring ? "subscription" : "payment") as "subscription" | "payment",
    ui_mode: "embedded_page" as const,
    return_url: options.returnUrl,
    // Managed Payments (on by default for this account) requires a tax_code
    // on every product; disable it as the original checkout did.
    managed_payments: { enabled: false },
    ...(customerId && { customer: customerId }),
    ...(discounts && { discounts }),
    ...(!isRecurring && {
      payment_intent_data: {
        description: productDescription,
        // Prepaid services are held, not charged, until a lawyer accepts.
        ...(isPrepaidService && { capture_method: "manual" as const }),
        metadata: extraMeta,
      },
    }),
    ...(effectiveUserId && {
      metadata: { userId: effectiveUserId, ...extraMeta },
      ...(isRecurring && { subscription_data: { metadata: { userId: effectiveUserId } } }),
    }),
    ...(!effectiveUserId && { metadata: extraMeta }),
  };

  // Legal/professional services: Stripe calculates and collects tax (HST)
  // at checkout; the practice handles filing and remittance. Until the
  // account's head-office address is set (part of account claim/go-live),
  // automatic tax is unavailable — fall back so checkout still works.
  let session;
  try {
    session = await stripe.checkout.sessions.create({
      ...baseParams,
      automatic_tax: { enabled: true },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (!/head office|tax/i.test(msg)) throw e;
    console.warn("Automatic tax unavailable (head office address not set); creating session without tax:", msg);
    session = await stripe.checkout.sessions.create(baseParams);
  }

  return session.client_secret;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: corsHeaders });
  try {
    const body = await req.json();
    if (body.environment !== "sandbox" && body.environment !== "live") {
      throw new Error("Invalid environment");
    }

    // When the caller is signed in, verify their JWT so member pricing and
    // purchase records are tied to the real account, not a claimed userId.
    let verifiedUserId: string | undefined;
    const token = req.headers.get("Authorization")?.replace("Bearer ", "");
    // Signed-out callers send the anon key, which getUser rejects.
    if (token) {
      const admin = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
      );
      const { data: { user } } = await admin.auth.getUser(token).catch(() => ({ data: { user: null } }));
      if (user) verifiedUserId = user.id;
    }

    // Memberships are requested as "plan:<id>"; the server picks the regular
    // or holiday price from today's date in Toronto, so clients can't pick it.
    let priceId: string = String(body.priceId ?? "");
    if (priceId.startsWith("plan:")) {
      const resolved = membershipPriceKey(priceId.slice(5));
      if (!resolved) throw new Error("Unknown membership plan");
      priceId = resolved;
    } else if (DIRECT_BLOCKED_KEYS.has(priceId)) {
      throw new Error("Request memberships by plan");
    }

    // Only return to this site (no open redirect through Stripe).
    const returnUrl = String(body.returnUrl ?? "");
    let returnHost = "";
    try { returnHost = new URL(returnUrl).hostname; } catch { /* invalid */ }
    if (!/^(www\.)?legalxpress\.ca$|\.up\.railway\.app$|^localhost$/.test(returnHost)) {
      throw new Error("Invalid return URL");
    }

    const clientSecret = await createCheckoutSession({
      priceId,
      quantity: body.quantity,
      customerEmail: body.customerEmail,
      userId: body.userId,
      verifiedUserId,
      returnUrl,
      environment: body.environment as StripeEnv,
    });
    return new Response(JSON.stringify({ clientSecret }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("create-checkout error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Checkout failed" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
