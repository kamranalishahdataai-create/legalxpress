import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useMembership } from "@/hooks/useMembership";
import { getStripeEnvironment } from "@/lib/stripe";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCard, ShoppingBag } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface SubscriptionRow {
  price_id: string;
  status: string;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
}

interface PurchaseRow {
  id: string;
  price_id: string;
  product_name: string | null;
  amount_cents: number | null;
  created_at: string;
}

function formatDate(iso: string | null) {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString("en-CA", { month: "long", day: "numeric", year: "numeric" });
}

export function MembershipCard() {
  const { user } = useAuth();
  const { membership } = useMembership();
  const { toast } = useToast();
  const [sub, setSub] = useState<SubscriptionRow | null>(null);
  const [purchases, setPurchases] = useState<PurchaseRow[]>([]);
  const [openingPortal, setOpeningPortal] = useState(false);

  useEffect(() => {
    if (!user) return;
    const env = getStripeEnvironment();
    supabase
      .from("subscriptions")
      .select("price_id, status, current_period_end, cancel_at_period_end")
      .eq("user_id", user.id)
      .eq("environment", env)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => setSub(data ?? null));
    supabase
      .from("purchases")
      .select("id, price_id, product_name, amount_cents, created_at")
      .eq("user_id", user.id)
      .eq("environment", env)
      .order("created_at", { ascending: false })
      .limit(5)
      .then(({ data }) => setPurchases(data ?? []));
  }, [user]);

  const openBillingPortal = async () => {
    setOpeningPortal(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-portal-session", {
        body: { environment: getStripeEnvironment(), returnUrl: `${window.location.origin}/portal` },
      });
      if (error || !data?.url) throw new Error(data?.error || error?.message || "Could not open billing portal");
      window.open(data.url, "_blank");
    } catch (e) {
      toast({
        title: "Billing portal unavailable",
        description: e instanceof Error ? e.message : "Please try again or contact us.",
        variant: "destructive",
      });
    } finally {
      setOpeningPortal(false);
    }
  };

  const periodEnd = formatDate(sub?.current_period_end ?? null);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-secondary" />
          <CardTitle className="font-display">Membership & purchases</CardTitle>
        </div>
        <CardDescription className="font-body">
          Your plan, billing and one-time purchases.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          {membership?.is_active ? (
            <Badge className="bg-forest/10 text-forest">Active · {membership.plan}</Badge>
          ) : (
            <Badge variant="outline">No active membership</Badge>
          )}
          {sub && periodEnd && (
            <span className="text-sm text-muted-foreground">
              {sub.cancel_at_period_end || sub.status === "canceled"
                ? `Access until ${periodEnd}`
                : `Next billing date: ${periodEnd}`}
            </span>
          )}
        </div>
        {sub?.cancel_at_period_end && periodEnd && (
          <p className="text-xs text-muted-foreground">
            Cancellation takes effect at the end of your paid month. The remainder of your 12-month
            commitment is handled with the practice directly.
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {sub ? (
            <Button variant="outline" size="sm" onClick={openBillingPortal} disabled={openingPortal}>
              {openingPortal ? "Opening…" : "Manage billing & cancellation"}
            </Button>
          ) : (
            <Button variant="outline" size="sm" asChild>
              <Link to="/subscriptions">See membership plans</Link>
            </Button>
          )}
        </div>
        {purchases.length > 0 && (
          <div className="border-t border-border pt-4">
            <p className="text-sm font-medium flex items-center gap-2 mb-3">
              <ShoppingBag className="h-4 w-4 text-secondary" /> Recent purchases
            </p>
            <ul className="space-y-2">
              {purchases.map((p) => (
                <li key={p.id} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{p.product_name ?? p.price_id}</span>
                  <span className="font-medium">
                    {p.amount_cents != null ? `$${(p.amount_cents / 100).toFixed(2)}` : ""}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
