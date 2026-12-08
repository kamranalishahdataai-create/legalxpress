import { Link } from "react-router-dom";
import { Gift, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { activeHolidayPromotion, nextHolidayPromotion, HOLIDAY_DISCOUNT_PERCENT } from "@/lib/holidayPromotions";

const fmt = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("en-CA", { month: "long", day: "numeric" });

/** Holiday membership deal banner: live deal, or the next upcoming one. */
export function HolidayPromoBanner() {
  const active = activeHolidayPromotion();
  const next = active ? null : nextHolidayPromotion();
  return (
    <section aria-label="Holiday membership deal" className="bg-gradient-to-r from-secondary/25 via-secondary/10 to-secondary/25 border-y-2 border-secondary">
      <div className="container mx-auto px-4 py-8 md:py-10 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
        <div className="flex items-center gap-3">
          <Gift className="h-10 w-10 text-secondary shrink-0" />
          {active ? (
            <p className="font-body text-lg md:text-xl text-foreground">
              <strong className="font-display text-2xl md:text-3xl block">{active.name} deal:</strong> {HOLIDAY_DISCOUNT_PERCENT}% off memberships, the Contract Library, research packs and prepaid services, through {fmt(active.end)}. Join at the holiday price for your full 12-month term.
            </p>
          ) : (
            <p className="font-body text-lg md:text-xl text-foreground">
              <strong className="font-display text-2xl md:text-3xl block">Next holiday deal:</strong> {HOLIDAY_DISCOUNT_PERCENT}% off every membership for {next!.name}, {fmt(next!.start)}{next!.start !== next!.end ? ` to ${fmt(next!.end)}` : ""}.
            </p>
          )}
        </div>
        <Button className="bg-secondary hover:bg-secondary/90 text-secondary-foreground shrink-0" size="lg" asChild>
          <Link to="/subscriptions">{active ? "Join now" : "See plans"} <ArrowRight className="h-4 w-4 ml-1" /></Link>
        </Button>
      </div>
    </section>
  );
}
