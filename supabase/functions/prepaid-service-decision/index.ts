import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { type StripeEnv, createStripeClient } from "../_shared/stripe.ts";

// Roster lawyers (and the admin) list prepaid service requests awaiting a
// decision, and accept (capture the held card payment) or decline (release
// the hold so the client is never charged).
const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("list") }),
  z.object({ action: z.enum(["accept", "decline"]), purchaseId: z.string().uuid() }),
]);

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const token = req.headers.get("Authorization")?.replace("Bearer ", "");
  if (!token) return json({ error: "Sign in required" }, 401);
  const { data: { user } } = await admin.auth.getUser(token);
  if (!user) return json({ error: "Sign in required" }, 401);
  const { data: roles } = await admin.from("user_roles").select("role").eq("user_id", user.id);
  if (!roles?.some((r: { role: string }) => r.role === "lawyer" || r.role === "admin")) return json({ error: "Not allowed" }, 403);

  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
  const body = parsed.data;

  if (body.action === "list") {
    const { data, error } = await admin.from("purchases")
      .select("id, product_name, amount_cents, currency, status, created_at, holiday_promotion")
      .eq("status", "awaiting_lawyer").order("created_at");
    if (error) return json({ error: error.message }, 500);
    return json({ requests: data });
  }

  const { data: p } = await admin.from("purchases").select("id, status, payment_intent_id, environment").eq("id", body.purchaseId).maybeSingle();
  if (!p || p.status !== "awaiting_lawyer" || !p.payment_intent_id) return json({ error: "This request is no longer awaiting a decision" }, 409);
  const stripe = createStripeClient(p.environment as StripeEnv);
  try {
    if (body.action === "accept") await stripe.paymentIntents.capture(p.payment_intent_id);
    else await stripe.paymentIntents.cancel(p.payment_intent_id);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    // A hold that expired was never charged; treat it as released.
    if (!/canceled|expired/i.test(msg)) return json({ error: "Payment update failed" }, 502);
    await admin.from("purchases").update({ status: "released", decided_by: user.id, decided_at: new Date().toISOString() }).eq("id", p.id);
    return json({ status: "released", note: "The card hold had already expired; the client was not charged." });
  }
  const status = body.action === "accept" ? "paid" : "released";
  await admin.from("purchases").update({ status, decided_by: user.id, decided_at: new Date().toISOString() }).eq("id", p.id);
  return json({ status });
});
