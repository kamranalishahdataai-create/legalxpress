import { Link, useSearchParams } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";

const CheckoutReturn = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");

  return (
    <Layout>
      <div className="pt-32 pb-20 min-h-screen bg-gradient-to-b from-background to-muted/20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-xl">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="h-6 w-6 text-secondary" />
                <CardTitle className="font-display">
                  {sessionId ? "Payment received" : "Checkout status unavailable"}
                </CardTitle>
              </div>
              <CardDescription className="font-body">
                {sessionId
                  ? "Thank you. Your membership or purchase activates when the payment is confirmed — this usually takes a few seconds. You'll see it in your client portal."
                  : "We couldn't read the checkout session. If you completed a payment, it will still appear in your client portal shortly."}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Button asChild><Link to="/portal">Go to your client portal</Link></Button>
              <Button variant="outline" asChild><Link to="/home">Back to the site</Link></Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default CheckoutReturn;
