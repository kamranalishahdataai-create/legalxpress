import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Gift, ArrowRight } from "lucide-react";
import { activeHolidayPromotion, nextHolidayPromotion, HOLIDAY_DISCOUNT_PERCENT } from "@/lib/holidayPromotions";


function countdown(target: Date, now: Date) {
  const ms = Math.max(0, target.getTime() - now.getTime());
  const d = Math.floor(ms / 86400000), h = Math.floor(ms / 3600000) % 24, m = Math.floor(ms / 60000) % 60;
  return d > 0 ? `${d}d ${h}h ${m}m` : `${h}h ${m}m`;
}

const addDay = (d: string) => { const t = new Date(`${d}T12:00:00Z`); t.setUTCDate(t.getUTCDate() + 1); return t.toISOString().slice(0, 10); };

/** Site-wide holiday deal ribbon with a live countdown. Hidden on checkout and workspace screens. */
export function HolidayRibbon() {
  const { pathname } = useLocation();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(t); }, []);
  if (/^\/(checkout|portal|admin|lawyer-portal)(\/|$)/.test(pathname)) return null;

  const active = activeHolidayPromotion(now);
  const next = active ? null : nextHolidayPromotion(now);
  const target = new Date(`${active ? addDay(active.end) : next!.start}T00:00:00-05:00`);

  return (
    <div role="region" aria-label="Holiday deal" className="sticky top-0 z-40 bg-secondary text-secondary-foreground shadow-md">
      <div className="container mx-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-2 text-sm font-body text-center">
        <Gift className="h-4 w-4 shrink-0" aria-hidden />
        {active ? (
          <span><strong className="font-display text-base">{active.name}: {HOLIDAY_DISCOUNT_PERCENT}% OFF</strong> memberships, Contract Library, research packs & prepaid services · ends in <strong className="tabular-nums">{countdown(target, now)}</strong></span>
        ) : (
          <span><strong className="font-display">Next holiday deal — {next!.name}:</strong> {HOLIDAY_DISCOUNT_PERCENT}% off starts in <strong className="tabular-nums">{countdown(target, now)}</strong></span>
        )}
        <Link to="/subscriptions" className="inline-flex items-center gap-1 rounded-full bg-background px-3 py-0.5 font-semibold text-foreground hover:bg-background/90">
          {active ? "Claim deal" : "See plans"} <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
