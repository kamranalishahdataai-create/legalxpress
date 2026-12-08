import { createClient } from "npm:@supabase/supabase-js@2";
import { type StripeEnv, createStripeClient, verifyWebhook } from "../_shared/stripe.ts";

let _supabase: ReturnType<typeof createClient> | null = null;
function getSupabase() {
  if (!_supabase) {
    _supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
  }
  return _supabase;
}

// Membership plan names must match the admin dashboard's plan list so
// member-gated features (useMembership) unlock on payment.
const MEMBERSHIP_PLAN_BY_PRICE: Record<string, string> = {
  essential_monthly: "Essential",
  starter_monthly: "Starter",
  professional_monthly: "Professional",
  executive_monthly: "Executive",
  corporate_starter_monthly: "Business Starter",
  corporate_a_monthly: "Corporate Package A",
  corporate_b_monthly: "Corporate Package B",
  corporate_c_monthly: "Corporate Package C",
  essential_regular_monthly: "Essential",
  starter_regular_monthly: "Starter",
  professional_regular_monthly: "Professional",
  executive_regular_monthly: "Executive",
  corporate_starter_regular_monthly: "Business Starter",
  corporate_a_regular_monthly: "Corporate Package A",
  corporate_b_regular_monthly: "Corporate Package B",
  corporate_c_regular_monthly: "Corporate Package C",
};

const CONTRACT_LIBRARY_PRICES = new Set([
  "contract_library_en_monthly",
  "contract_library_fr_monthly",
]);

function resolvePriceId(item: any): string {
  return item?.price?.lookup_key
    || item?.price?.metadata?.lovable_external_id
    || item?.price?.id;
}

function isAccessActive(status: string, periodEnd: number | null): boolean {
  if (status === "active" || status === "trialing" || status === "past_due") {
    return !periodEnd || periodEnd * 1000 > Date.now();
  }
  // Canceled with time left keeps access until the paid month ends.
  if (status === "canceled") return !!periodEnd && periodEnd * 1000 > Date.now();
  return false;
}

async function syncMembership(userId: string, priceId: string, active: boolean) {
  const plan = MEMBERSHIP_PLAN_BY_PRICE[priceId];
  if (!plan) return;
  await getSupabase()
    .from("memberships")
    .upsert({ user_id: userId, plan, is_active: active }, { onConflict: "user_id" });
}

async function syncContractLibrary(userId: string, priceId: string, active: boolean, subscription: any) {
  if (!CONTRACT_LIBRARY_PRICES.has(priceId)) return;
  const item = subscription.items?.data?.[0];
  const periodStart = item?.current_period_start ?? subscription.current_period_start;
  const periodEnd = item?.current_period_end ?? subscription.current_period_end;
  await getSupabase()
    .from("contract_subscriptions")
    .upsert(
      {
        user_id: userId,
        is_active: active,
        stripe_subscription_id: subscription.id,
        current_period_start: periodStart ? new Date(periodStart * 1000).toISOString() : null,
        current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
      },
      { onConflict: "stripe_subscription_id" }
    );
}

async function handleSubscriptionUpsert(subscription: any, env: StripeEnv) {
  // Subscriptions from the original checkout carry user_id instead of userId.
  const userId = subscription.metadata?.userId ?? subscription.metadata?.user_id;
  const item = subscription.items?.data?.[0];
  const priceId = resolvePriceId(item);
  const periodStart = item?.current_period_start ?? subscription.current_period_start;
  const periodEnd = item?.current_period_end ?? subscription.current_period_end;

  await getSupabase().from("subscriptions").upsert(
    {
      user_id: userId ?? "00000000-0000-0000-0000-000000000000",
      stripe_subscription_id: subscription.id,
      stripe_customer_id: subscription.customer,
      product_id: item?.price?.product,
      price_id: priceId,
      status: subscription.status,
      current_period_start: periodStart ? new Date(periodStart * 1000).toISOString() : null,
      current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
      cancel_at_period_end: subscription.cancel_at_period_end || false,
      environment: env,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "stripe_subscription_id" }
  );

  if (userId) {
    const active = isAccessActive(subscription.status, periodEnd ?? null);
    await syncMembership(userId, priceId, active);
    await syncContractLibrary(userId, priceId, active, subscription);
  }
}

async function handleSubscriptionDeleted(subscription: any, env: StripeEnv) {
  await getSupabase()
    .from("subscriptions")
    .update({ status: "canceled", updated_at: new Date().toISOString() })
    .eq("stripe_subscription_id", subscription.id)
    .eq("environment", env);

  const userId = subscription.metadata?.userId ?? subscription.metadata?.user_id;
  if (userId) {
    const priceId = resolvePriceId(subscription.items?.data?.[0]);
    await syncMembership(userId, priceId, false);
    await syncContractLibrary(userId, priceId, false, subscription);
  }
}

async function handleCheckoutCompleted(session: any, env: StripeEnv) {
  if (session.payment_status === "unpaid") return; // delayed methods settle later
  if (session.mode !== "payment") return; // subscriptions handled above

  const stripe = createStripeClient(env);
  const lineItems = await stripe.checkout.sessions.listLineItems(session.id, { limit: 5 });
  const first = lineItems.data[0];
  const priceId = first?.price?.lookup_key
    || (first?.price as any)?.metadata?.lovable_external_id
    || session.metadata?.priceId
    || first?.price?.id
    || "unknown";

  let productName: string | null = null;
  const productRef = first?.price?.product;
  if (productRef) {
    const product = await stripe.products.retrieve(
      typeof productRef === "string" ? productRef : productRef.id
    );
    productName = product.name;
  }

  await getSupabase().from("purchases").upsert(
    {
      user_id: session.metadata?.userId || null,
      stripe_session_id: session.id,
      stripe_customer_id: session.customer || null,
      price_id: priceId,
      product_name: productName,
      amount_cents: session.amount_total ?? null,
      currency: session.currency ?? "cad",
      status: session.metadata?.prepaidService === "true" ? "awaiting_lawyer" : "paid",
      payment_intent_id: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id ?? null,
      holiday_promotion: session.metadata?.holidayPromotion ?? null,
      environment: env,
    },
    { onConflict: "stripe_session_id" }
  );
}

async function handleWebhook(req: Request, env: StripeEnv) {
  const event = await verifyWebhook(req, env);

  switch (event.type) {
    case "customer.subscription.created":
    case "customer.subscription.updated":
      await handleSubscriptionUpsert(event.data.object, env);
      break;
    case "customer.subscription.deleted":
      await handleSubscriptionDeleted(event.data.object, env);
      break;
    case "checkout.session.completed":
      await handleCheckoutCompleted(event.data.object, env);
      break;
    case "checkout.session.async_payment_succeeded":
      await handleCheckoutCompleted(event.data.object, env);
      break;
    default:
      console.log("Unhandled event:", event.type);
  }
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }
  const rawEnv = new URL(req.url).searchParams.get("env");
  if (rawEnv !== "sandbox" && rawEnv !== "live") {
    console.error("Webhook received with invalid or missing env query parameter:", rawEnv);
    return new Response(JSON.stringify({ received: true, ignored: "invalid env" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }
  const env: StripeEnv = rawEnv;
  try {
    await handleWebhook(req, env);
    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Webhook error:", e);
    return new Response("Webhook error", { status: 400 });
  }
});
