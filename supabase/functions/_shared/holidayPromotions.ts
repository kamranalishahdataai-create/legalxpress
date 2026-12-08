// Hard-coded Canadian holiday membership promotions. Pure TypeScript so the
// site (via src/lib/holidayPromotions.ts) and the create-checkout function
// share one calendar. Dates are evaluated in Toronto time.

export const HOLIDAY_DISCOUNT_PERCENT = 50;
export const PROMO_TIME_ZONE = "America/Toronto";

export interface HolidayPromotion {
  id: string;
  name: string;
  start: string; // YYYY-MM-DD inclusive, Toronto time
  end: string; // YYYY-MM-DD inclusive, Toronto time
}

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (y: number, m: number, d: number) => {
  const dt = new Date(Date.UTC(y, m - 1, d));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
};
const addDays = (date: string, days: number) => {
  const [y, m, d] = date.split("-").map(Number);
  return iso(y, m, d + days);
};
// nth weekday (0=Sun) of a month; n=1 first.
const nthWeekday = (y: number, m: number, weekday: number, n: number) => {
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  return iso(y, m, 1 + ((weekday - first + 7) % 7) + (n - 1) * 7);
};
const easterSunday = (y: number) => {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return iso(y, month, day);
};
// Victoria Day: the Monday before May 25.
const victoriaDay = (y: number) => {
  const may24 = new Date(Date.UTC(y, 4, 24)).getUTCDay();
  return iso(y, 5, 24 - ((may24 + 6) % 7));
};

// A promotion runs on the holiday itself and the two days before it, except
// where a named shopping window is longer.
const around = (id: string, name: string, day: string): HolidayPromotion => ({ id, name, start: addDays(day, -2), end: day });

export function holidayPromotionsForYear(y: number): HolidayPromotion[] {
  const blackFriday = addDays(nthWeekday(y, 11, 4, 4), 1); // day after US Thanksgiving
  return [
    { id: "new-year", name: "New Year's", start: iso(y, 1, 1), end: iso(y, 1, 2) },
    around("family-day", "Family Day", nthWeekday(y, 2, 1, 3)),
    { id: "easter", name: "Easter weekend", start: addDays(easterSunday(y), -2), end: addDays(easterSunday(y), 1) },
    around("victoria-day", "Victoria Day", victoriaDay(y)),
    around("canada-day", "Canada Day", iso(y, 7, 1)),
    around("civic-holiday", "Civic Holiday", nthWeekday(y, 8, 1, 1)),
    around("labour-day", "Labour Day", nthWeekday(y, 9, 1, 1)),
    around("thanksgiving", "Thanksgiving", nthWeekday(y, 10, 1, 2)),
    { id: "black-friday", name: "Black Friday to Cyber Monday", start: blackFriday, end: addDays(blackFriday, 3) },
    { id: "christmas", name: "Christmas & Boxing Day", start: iso(y, 12, 24), end: iso(y, 12, 26) },
    { id: "new-years-eve", name: "New Year's Eve", start: iso(y, 12, 31), end: iso(y, 12, 31) },
  ];
}

export function torontoDate(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: PROMO_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function activeHolidayPromotion(now: Date = new Date()): HolidayPromotion | null {
  const today = torontoDate(now);
  const y = Number(today.slice(0, 4));
  return holidayPromotionsForYear(y).find((p) => today >= p.start && today <= p.end) ?? null;
}

export function nextHolidayPromotion(now: Date = new Date()): HolidayPromotion {
  const today = torontoDate(now);
  const y = Number(today.slice(0, 4));
  return [...holidayPromotionsForYear(y), ...holidayPromotionsForYear(y + 1)].find((p) => p.start > today)!;
}

// Membership checkout keys. The holiday price is 50% of the regular price.
export const MEMBERSHIP_PRICE_KEYS: Record<string, { regular: string; holiday: string }> = {
  essential: { regular: "essential_regular_monthly", holiday: "essential_monthly" },
  starter: { regular: "starter_regular_monthly", holiday: "starter_monthly" },
  professional: { regular: "professional_regular_monthly", holiday: "professional_monthly" },
  executive: { regular: "executive_regular_monthly", holiday: "executive_monthly" },
  "corporate-starter": { regular: "corporate_starter_regular_monthly", holiday: "corporate_starter_monthly" },
  "corporate-a": { regular: "corporate_a_regular_monthly", holiday: "corporate_a_monthly" },
  "corporate-b": { regular: "corporate_b_regular_monthly", holiday: "corporate_b_monthly" },
  "corporate-c": { regular: "corporate_c_regular_monthly", holiday: "corporate_c_monthly" },
};

// Regular monthly prices in CAD (before HST).
export const MEMBERSHIP_REGULAR_PRICES: Record<string, number> = {
  essential: 9.98,
  starter: 13.98,
  professional: 19.98,
  executive: 29.98,
  "corporate-starter": 58,
  "corporate-a": 198,
  "corporate-b": 998,
  "corporate-c": 1998,
  e2: 498,
};

export const holidayPrice = (regular: number) => Math.round(regular * (100 - HOLIDAY_DISCOUNT_PERCENT)) / 100;

/** Server-side: the price key to charge for a plan right now. */
export function membershipPriceKey(plan: string, now: Date = new Date()): string | null {
  const keys = MEMBERSHIP_PRICE_KEYS[plan];
  if (!keys) return null;
  return activeHolidayPromotion(now) ? keys.holiday : keys.regular;
}

// Non-membership products that also get the holiday discount (applied as a
// one-time 50% coupon at checkout: first Contract Library month, the whole
// research pack, or the whole prepaid legal service).
export const HOLIDAY_DISCOUNT_PRICE_IDS = new Set([
  "contract_library_en_monthly",
  "contract_library_fr_monthly",
  "research_pack_standard",
  "research_pack_member",
  "notary_standard", "notary_member",
  "will_standard", "will_member",
  "small_claims_standard", "small_claims_member",
  "separation_standard", "separation_member",
]);

// Prepaid legal services: the card is only authorised at checkout. The
// charge is captured when a roster lawyer accepts the work and released
// (never charged) when they decline.
export const PREPAID_SERVICE_PRICE_IDS = new Set([
  "notary_standard", "notary_member",
  "will_standard", "will_member",
  "small_claims_standard", "small_claims_member",
  "separation_standard", "separation_member",
]);

/** Whether a non-membership price gets 50% off right now. */
export const holidayDiscountApplies = (priceId: string, now: Date = new Date()) =>
  HOLIDAY_DISCOUNT_PRICE_IDS.has(priceId) && !!activeHolidayPromotion(now);
