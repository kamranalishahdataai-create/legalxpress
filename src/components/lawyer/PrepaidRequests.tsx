import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface PrepaidRequest {
  id: string;
  product_name: string | null;
  amount_cents: number | null;
  currency: string;
  created_at: string;
  holiday_promotion: string | null;
}

const call = async (body: Record<string, unknown>) => {
  const { data, error } = await supabase.functions.invoke("prepaid-service-decision", { body });
  if (error || data?.error) throw new Error(typeof data?.error === "string" ? data.error : "Request failed");
  return data;
};

export function PrepaidRequests() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["prepaid-requests"],
    queryFn: async () => (await call({ action: "list" })).requests as PrepaidRequest[],
  });
  const decide = useMutation({
    mutationFn: (v: { purchaseId: string; action: "accept" | "decline" }) => call(v),
    onSuccess: (res, v) => {
      toast.success(res.note ?? (v.action === "accept" ? "Accepted — the client's card has been charged." : "Declined — the hold was released and the client is not charged."));
      qc.invalidateQueries({ queryKey: ["prepaid-requests"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-display">Prepaid service requests</CardTitle>
        <CardDescription>
          The client's card is only held. Accepting charges it; declining releases the hold. Card holds expire after about 7 days, so decide promptly.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
        {!isLoading && !data?.length && <p className="text-sm text-muted-foreground">No requests awaiting a decision.</p>}
        {data?.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-3">
            <div>
              <p className="font-medium">{r.product_name ?? "Legal service"}</p>
              <p className="text-sm text-muted-foreground">
                ${((r.amount_cents ?? 0) / 100).toFixed(2)} {r.currency.toUpperCase()} · {new Date(r.created_at).toLocaleDateString("en-CA")}
                {r.holiday_promotion && <Badge variant="secondary" className="ml-2">Holiday deal</Badge>}
              </p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" disabled={decide.isPending} onClick={() => decide.mutate({ purchaseId: r.id, action: "accept" })}>Accept</Button>
              <Button size="sm" variant="outline" disabled={decide.isPending} onClick={() => decide.mutate({ purchaseId: r.id, action: "decline" })}>Decline</Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
