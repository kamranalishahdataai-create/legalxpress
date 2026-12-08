export * from "../../supabase/functions/_shared/holidayPromotions";
import { activeHolidayPromotion, holidayPrice, MEMBERSHIP_REGULAR_PRICES } from "../../supabase/functions/_shared/holidayPromotions";

export interface PlanPrice { regular: number; current: number; onPromo: boolean }

/** Price to display for a membership plan right now. */
export function planPrice(plan: keyof typeof MEMBERSHIP_REGULAR_PRICES | string, now: Date = new Date()): PlanPrice {
  const regular = MEMBERSHIP_REGULAR_PRICES[plan];
  const onPromo = !!activeHolidayPromotion(now);
  return { regular, current: onPromo ? holidayPrice(regular) : regular, onPromo };
}

export const formatCad = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

/** Current price label for a plan, e.g. "$9.98". */
export const fromPrice = (plan: string) => formatCad(planPrice(plan).current);
