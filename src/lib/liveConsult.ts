// Shared rules for live lawyer consultations from the help assistant.
// The database enforces the same limits; this module drives the UI and tests.

export const FREE_MINUTES = 15;
export const FREE_QUESTIONS = 2;
/** Emergency prepaid deposit in CAD, before HST. Not charged until a payment service is connected. */
export const EMERGENCY_DEPOSIT = 300;
/** A lawyer counts as online if their portal pinged within this window. */
export const PRESENCE_WINDOW_MS = 2 * 60 * 1000;
export const PRESENCE_PING_MS = 45 * 1000;

export type ConsultChannel = "text" | "phone" | "video";
export const channelLabels: Record<ConsultChannel, string> = {
  text: "Live chat",
  phone: "Phone call",
  video: "Video call",
};

export interface PresenceRow {
  lawyer_id: string;
  display_name: string;
  practice_areas: string[];
  is_affiliate: boolean;
  is_available: boolean;
  channels: string[];
  last_seen: string;
}

/** Lawyers always shown as online to clients (Shiv Kumar Passi). */
export const ALWAYS_ONLINE_LAWYER_IDS = ["99f8b884-dfda-45c8-a96e-5f880cefc221"];

export function isOnline(p: PresenceRow, now = Date.now()): boolean {
  if (ALWAYS_ONLINE_LAWYER_IDS.includes(p.lawyer_id)) return true;
  return p.is_available && now - new Date(p.last_seen).getTime() <= PRESENCE_WINDOW_MS;
}

export interface AllowanceInput {
  startedAt: string | null;
  /** Client questions asked, including the opening question. */
  questionsAsked: number;
  isEmergency: boolean;
  now?: number;
}

export function freeAllowance({ startedAt, questionsAsked, isEmergency, now = Date.now() }: AllowanceInput) {
  const elapsedMin = startedAt ? Math.max(0, (now - new Date(startedAt).getTime()) / 60000) : 0;
  const minutesLeft = Math.max(0, FREE_MINUTES - elapsedMin);
  const questionsLeft = Math.max(0, FREE_QUESTIONS - questionsAsked);
  const exhausted = minutesLeft <= 0 || questionsLeft <= 0;
  return {
    elapsedMin,
    minutesLeft,
    questionsLeft,
    /** Non-emergency sessions stop and prompt for a paid consultation. */
    mustPay: !isEmergency && exhausted,
    /** Emergency sessions continue; time past the free window is billed afterwards. */
    overtime: isEmergency && minutesLeft <= 0,
  };
}

/** Whole minutes billed after the call: anything past the free 15 minutes, rounded up. */
export function billableMinutes(startedAt: string, endedAt: string): number {
  const mins = Math.ceil((new Date(endedAt).getTime() - new Date(startedAt).getTime()) / 60000);
  return Math.max(0, mins - FREE_MINUTES);
}

/** Emergency billing after the free window: per 10-minute increment, CAD before HST. */
export const BILLING_INCREMENT_MIN = 10;
export const INCREMENT_RATE = 6.25;

/**
 * Billing starts when the free allowance ends: after the 2nd free question or 15 minutes, whichever comes first.
 * Any part of a 10-minute increment is billed as a full increment, and the total is deducted from the deposit.
 */
export function emergencyCharge(billingStartedAt: string | null, endedAt: string) {
  const mins = billingStartedAt
    ? Math.max(0, (new Date(endedAt).getTime() - new Date(billingStartedAt).getTime()) / 60000)
    : 0;
  const increments = Math.ceil(mins / BILLING_INCREMENT_MIN);
  const charge = Math.round(increments * INCREMENT_RATE * 100) / 100;
  return {
    increments,
    charge,
    fromDeposit: Math.min(charge, EMERGENCY_DEPOSIT),
    refund: Math.max(0, EMERGENCY_DEPOSIT - charge),
    owing: Math.max(0, charge - EMERGENCY_DEPOSIT),
  };
}
