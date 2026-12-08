# Payments build-out roadmap

## Current site updates
- [x] Remove remaining lawyer-run firm/practice implications from website copy and metadata; verify updated public pages.
- [x] Publish E-2 $249/month and EB-5 lawyer-contact details consistently (consultation-based enrolment).
- [x] Show ILA/process add-ons for any plan and Executive 25% discount.
- [x] Align Services, Plans, footer, FAQ and service details with the revised organization.
- [x] Run rule tests and check updated pages and links on desktop and mobile.

- [x] Add all site products/prices to Stripe (memberships, Contract Library, research packs, fixed-price services)
- [x] Database: subscriptions + purchases tables (RLS + grants)
- [x] Edge: payments-webhook — activates membership on payment, syncs subscription status, records one-time purchases
- [x] Edge: create-portal-session — cancellation stops after the paid month
- [x] Edge: create-checkout — member prices require a verified active membership
- [x] Frontend: checkout on plans, Contract Library, research pack, fixed-price services (member vs standard price)
- [x] Frontend: membership/billing management in the client portal
- [x] Tests for member-price gating and activation rules (93/93 pass)
- [x] Verified end-to-end in preview: guest service purchase, membership subscription, member pack purchase

Follow-ups (not built):
- Research pack usage tracking (packs are recorded; deducting reports per search is not wired)
- Automatic $6.25/10-min emergency overage charge after the call (deposit capture works; settlement is manual)
