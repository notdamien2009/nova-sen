/**
 * One place for the switches that turn on paid features later.
 * Leave them empty for a local or free launch: the site shows “coming soon”
 * and never pretends to collect anything.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/$/, "");

/** POST endpoint for the Family waitlist, e.g. a Supabase Edge Function or REST insert URL. */
export const WAITLIST_URL = process.env.NEXT_PUBLIC_WAITLIST_URL || "";

export const PAYMENTS_ENABLED =
  !!process.env.NEXT_PUBLIC_STRIPE_FAMILY_MONTHLY_LINK;

export const PRICES = { monthly: "£3.99", yearly: "£29" };

/** Optional contact address shown on the privacy page. */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";
/** Stripe Payment Links for the Family plan (phase 2). */
export const STRIPE_MONTHLY_LINK =
  process.env.NEXT_PUBLIC_STRIPE_FAMILY_MONTHLY_LINK || "";
export const STRIPE_YEARLY_LINK =
  process.env.NEXT_PUBLIC_STRIPE_FAMILY_YEARLY_LINK || "";
