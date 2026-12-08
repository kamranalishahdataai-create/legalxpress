// Single source for what each personal membership tier includes.
import { EXECUTIVE_ADD_ON_DISCOUNT } from "./membershipExtensions";
export const EXECUTIVE_FIRST_TIME_DISCOUNT = 15; // percent

export const PERSONAL_PLAN_FEATURES = {
  essential: [
    "Connect with a lawyer through your membership",
    "Notary: $10 member fee per document",
    "Simple will: $100 member fee",
    "Email support",
  ],
  starter: [
    "Everything in Essential, plus:",
    "Ontario small claims pre-trial package: $999 member fee",
    "Agreed separation / marriage contract: $999 member fee",
  ],
  professional: [
    "Everything in Starter, plus:",
    "Unlimited Case Law Research Tool reports, fair use",
    "Unlimited Contract Library downloads (PDF or Word), fair use",
  ],
  executive: [
    "Everything in Professional, plus:",
    `${EXECUTIVE_ADD_ON_DISCOUNT}% off Independent Legal Advice and Process Service add-ons`,
    `${EXECUTIVE_FIRST_TIME_DISCOUNT}% first-time discount on additional legal services outside your package`,
    `${EXECUTIVE_FIRST_TIME_DISCOUNT}% first-time client discount from participating affiliates`,
  ],
} as const;

export const PERSONAL_PLAN_NOT_INCLUDED = {
  essential: ["Small claims and separation / marriage contract services (available in Starter and above)"],
} as const;
