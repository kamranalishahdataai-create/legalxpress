import { activeHolidayPromotion, formatCad, planPrice, HOLIDAY_DISCOUNT_PERCENT } from "@/lib/holidayPromotions";
import { cn } from "@/lib/utils";

/** Current membership price, with the regular price struck through during a holiday promotion. */
export function MembershipPrice({ plan, className, priceClassName = "text-3xl", suffix }: { plan: string; className?: string; priceClassName?: string; suffix?: string }) {
  const { regular, current, onPromo } = planPrice(plan);
  const promo = activeHolidayPromotion();
  return (
    <span className={cn("inline-flex flex-wrap items-baseline gap-x-2 gap-y-1", className)}>
      <span className={cn("font-display font-bold text-foreground", priceClassName)}>{formatCad(current)}</span>
      {onPromo && <span className="text-base text-muted-foreground line-through font-body">{formatCad(regular)}</span>}
      {suffix && <span className="text-sm text-muted-foreground font-body">{suffix}</span>}
      {onPromo && promo && (
        <span className="basis-full text-xs font-semibold text-secondary font-body">
          {HOLIDAY_DISCOUNT_PERCENT}% off · {promo.name} deal
        </span>
      )}
    </span>
  );
}
