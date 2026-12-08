export const PRACTICE = {
  name: "LegalXpress",
  lawyer: "Shiv Kumar Passi",
  currency: "CAD",
  membershipMonths: 12,
  referralFee: 0,
  referralReward: 0,
} as const;

export const PRICE_NOTICE = "Prices are in Canadian dollars. HST is added to all fees. Court and government filing fees, disbursements and third-party charges are extra and are itemized on your account. Member prices apply only to the services and scope described on this page.";
export const LAWYER_NOTICE = "Provided by an independent licensed lawyer on the LegalXpress roster. LegalXpress is a membership company, not a law firm.";
export const MEMBERSHIP_MODEL_NOTICE = "LegalXpress is a membership company, not a law firm. Membership gives you access to independent licensed lawyers on our roster and their services at discounted member rates. Legal services are provided by the lawyer you work with, who is responsible for that work under their own licence.";
export const JURISDICTION_NOTICE = "Roster lawyers currently provide services under Ontario licensing. Members in other provinces are welcome where the matter is governed by Ontario or federal law; where another province’s law applies, we connect you with a lawyer licensed there.";
export const REFERRAL_POLICY = "LegalXpress does not receive any referral fee, commission or other benefit from any professional in this network, and does not pay any. Participating professionals may offer members a courtesy discount on their own fees; any discount is their decision and comes entirely out of their fee.";
export const MEMBERSHIP_NOTICE = "Your monthly membership fee is a subscription fee paid to LegalXpress, a membership company. It gives you access to lawyers on our roster, member pricing and the services listed as included for your plan, and member tools. It is not a legal retainer, deposit or prepayment toward any specific legal service and is not held in trust. Each legal service is opened by the roster lawyer as a separate matter under that lawyer's own written engagement; services included in your plan are provided at no additional charge, and any other service is billed when delivered at the member fee, plus HST, filing fees and disbursements. Memberships are 12-month commitments billed monthly. Fees for a billing period already provided are not refunded; amounts paid toward a specific legal service not performed are refunded in full.";
export const COMMUNITY_GOAL = "Our aim is to lower membership prices as our member base grows. Any reduction is announced to members in writing and applied at the next billing period. Current published prices are the only prices we commit to; future reductions are a goal, not a guarantee.";
export const CONFIDENTIALITY_NOTICE = "LegalXpress keeps membership and request information confidential under its privacy policy; submitting information to the company does not itself create solicitor-client privilege. Communications with an independent roster lawyer when seeking or receiving legal advice may be privileged and are subject to that lawyer's professional confidentiality obligations. The lawyer confirms any engagement separately. Please do not send sensitive documents until the lawyer requests them through an appropriate channel.";

export function unusedLegalServiceRefund(amountPaid: number, performed: boolean): number {
  return performed ? 0 : Math.max(0, amountPaid);
}