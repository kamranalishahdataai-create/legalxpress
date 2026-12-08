import { activeHolidayPromotion, HOLIDAY_DISCOUNT_PERCENT } from "@/lib/holidayPromotions";

/** Shown at checkout for non-membership items while a holiday deal runs. */
export function HolidayCheckoutNote({ firstMonth = false }: { firstMonth?: boolean }) {
  const promo = activeHolidayPromotion();
  if (!promo) return null;
  return (
    <p className="rounded-md border border-primary/40 bg-primary/10 px-3 py-2 text-sm font-medium text-foreground">
      {promo.name} deal: {HOLIDAY_DISCOUNT_PERCENT}% off {firstMonth ? "your first month" : "this price"}, applied automatically at payment.
    </p>
  );
}
