# NOVA Golden Steps — v0.8 trial and billing release candidate

## Pricing and offer
- Single learner: £17.99/month; £172.70/year (about 20% saving).
- Multi-learner: £22.99/month; £220.70/year (up to four learners).
- 21 days of free access from first verified sign-in with the new trial integration. No card or automatic payment during the trial. No automatic charge on expiry. Existing parent data stays intact.
- Trial applies once per parent account, not once per device. A new email/account is not prevented by this alone.
- No founding discount or school price has been activated.

## Status as delivered
Supabase migrations `golden_steps_billing_trial` and `golden_steps_trial_rpc_and_payment_fields` were applied to the dedicated Golden Steps project. Tested within a rolled-back transaction: 21-day interval, no trial restart, no user expiry editing, no cross-account insertion or reading, and no anonymous RPC. One existing parent account was already present before the migration. No existing learner data was overwritten. The first existing account receives its 21 days on first sign-in with this patch.

The existing NOVA Academy Stripe account was inspected. Only the original Academy products were seen; product creation approval was declined. No live product, checkout or charge was confirmed. Do not modify the Academy products or reuse their price IDs. VAT treatment is not confirmed. The package contains a *disabled* server checkout and billing status implementation using the same merchant; no secret keys are in it. Stripe billing is not operational until separately configured and end-to-end tested.

## Install (from the existing nova-sen repository)
1. Extract the ZIP into the existing repo root. Commit or back up the current working tree first.
2. `node scripts/install-billing.mjs --check`
3. `node scripts/install-billing.mjs`
4. `npm test`
5. `npm run build`
6. Review `git diff`. Push only when the build succeeds. No Git push or new paid deployment was initiated by this release.

The installer has guarded source anchors checked against main commit `101bba0cb4cb400abbe5839323eb8f3c93d4c383`. It changes existing pages in place without replacing the visual design, games or routine engine. The `--check` command performs source/syntax validation without editing source files. The full repository and Next build were not available locally for a complete installation or browser test. Preview local server serves the new static screens; the Vercel-only `/api/billing` endpoint is not routed by the local dev server, so local checkout is disabled.

The SQL reference is supplied for audit, not for reapplying to the existing production database. The live migrations are already in place.

## Preview behaviour
Home page has pricing, trial CTAs and a pricing navigation link. `/pricing` redirects to the homepage pricing section, replacing the old standalone Routine Studio price. The account panel shows the server-calculated trial expiry. The trial begins on account verification/sign-in, not merely on the homepage. The account page remains available regardless of trial expiry. During this rollout, preview access remains available after expiry; no payment will be taken. Check a signed-in parent sees the trial, then reload and confirm no change in trial start. Do not use real pupil records until full privacy/security QA is complete.

## Stripe setup (after VAT and approval)
Create two new products in the existing NOVA Academy merchant, with product metadata `nova_app=golden_steps` and `nova_plan=single` or `multi`. Each product must have a GBP monthly and annual recurring price with the exact amounts above, quantity one. Confirm tax handling before creation; check whether advertised prices are the total paid. Do not add an extra Stripe trial because the free trial lives in Supabase. Separate customer creation, app-specific metadata and four allowlisted price IDs prevent mixing with Academy subscriptions.

Vercel environment variables, **server only**:
```
GS_BILLING_ENABLED=false
GS_PAID_CONTENT_VERIFIED=false
GS_STRIPE_SECRET_KEY=   # restricted live key, checkout/customer/subscription/price/product/portal permissions only, no browser exposure
GS_SUPABASE_SERVICE_ROLE_KEY=   # dedicated Golden Steps service-role JWT, not Academy
GS_PRICE_SINGLE_MONTH=price_...
GS_PRICE_MULTI_MONTH=price_...
GS_PRICE_SINGLE_YEAR=price_...
GS_PRICE_MULTI_YEAR=price_...
GS_STRIPE_PORTAL_CONFIG=bpc_...
```
Set secrets directly in Vercel, never in source or chat. The portal must be a Golden Steps-specific configuration with plan switching disabled initially; cancellation and payment method management should be enabled. The server validates the authenticated parent against Supabase, verifies mapped Stripe customer metadata, price amount, currency, interval and app/product metadata, and uses a per-parent checkout lease and an open-session check to avoid parallel checkouts. A successful return URL alone never grants access; the status endpoint queries Stripe. This candidate intentionally does not have a production webhook or live test mode. Add signature-verified webhook reconciliation and isolated Stripe sandbox verification before charging. Do not set the two flags true until all launch gates have passed.

## Required launch gates (not passed yet)
- Build and hosted auth/registration confirmation, first account trial and cross-device expiry.
- Confirm tax/VAT policy, create exact live products/prices with approval, and separate sandbox products/test configuration. Use a separate test customer/DB mapping; never use live payments for QA.
- Complete test-mode end-to-end checkout, payment failure, cancellation, refunds and duplicate Checkout/parallel requests. Test invoice status and webhook retries/reconciliation. No live charge in this run.
- Enforce access to direct static lesson/game/fun URLs using a server-verified entitlement (including sandboxed iframe access). Current static files are public; the UI gate alone is not a complete paywall. Validate content security and response caching, plus existing game/lesson behaviour. Do not enable payment while this remains unresolved.
- Enforce one vs four learner entitlements across devices, including existing multi-learner trial records; preserve disabled learner records, never delete. This candidate only limits new learner creation in the workspace UI.
- Confirm subscription cancellation, access expiry and a path to export saved family records. Update all trial/pricing/terms/privacy copy, including legacy Studio pages. Verify tax/consumer-law obligations with appropriate advice.
- Trial reminder emails (days 1, 7, 14, 18 and 21) and delivery schedule are not wired yet. Configure the email provider and idempotent per-account notification records before enabling reminders.
- Supabase advisor reported leaked-password protection disabled; enable it if available, review authentication policy and test before public launch.

## QA scope
Ten targeted Node tests cover server-authoritative trial boundary/classification, config-off default, price validation and metadata isolation, subscription state, guest/unverified denial, disabled checkout, cross-origin rejection, trial-time checkout refusal and mocked paid subscription mapping. Database tests passed independently. Full end-to-end Stripe and production browser tests remain outstanding.
