# Claim ledger — Legacy Music Group (SEO pass, 2026-10-08)

Evidence packet: `SOURCE_OF_TRUTH.md` (2026-09-28 recovery: noindex preview,
rating markup + dated review count REMOVED, operational facts redo-required) +
`src/lib/data.ts` (sourced from legacymusicgroup.com 2026-05-07) + `BRIEF.md`.
Kept from prior partials (verified correct): FAQPage on `/faq`, Org/LocalBusiness/
WebSite schema on Home, `build-sitemap.mjs` + INDEXABLE gate, AI-crawler robots,
per-route prerender meta. Noindex + empty sitemap on the Netlify host are intentional.

## New / changed claims (`public/llms.txt` corrections)

| # | Claim | Evidence source | Label |
|---|---|---|---|
| 1 | REMOVED "Dallas' #1" superlative → owner GBP tagline | `data.ts` `contact.ownerTagline` | approved fact |
| 2 | REMOVED "4.4 stars / 128 reviews" + "best studio in Deep Ellum" framing → neutral Deep Ellum Q&A stating no aggregate rating | SOT removal record + `Reviews.tsx` ("does not state an aggregate rating") | approved fact |
| 3 | REMOVED "Founded ~2014" | `schemas.ts` marks it PLACEHOLDER estimate, never emitted | owner decision (confirm year) |
| 4 | REMOVED "Open daily 10am–1am" | No support in tree | owner decision (confirm hours) |
| 5 | REPLACED "50% deposit / 24h / $55 fee" + "Calendly / under a minute" with Bookly handoff (`/service-plus/`) + unconfirmed-terms note | `handoff.ts` BOOKING_HANDOFF_URL; `data.ts` cancellation copy is placeholder (48h) | approved fact + owner decision (terms) |
| 6 | Kept: NAP, prices, packages, engineer bios/credits, gear, Legacy Live details, service area | `data.ts` lines (contact, pricingTiers, engineers, gearList, studioEvents) + SOT booking observation | approved fact |

## QA/SEO pass (2026-10-08 — this run)

| # | Claim / change | Evidence source | Label |
|---|---|---|---|
| 7 | QA: home/services/pricing/contact/faq × 1440/768/390, zero page-level overflow; blank-shot scare was a headless reveal-timing artifact — DOM + injected-neutral screenshots prove content renders | /tmp/legacy-qa/ + CDP probe | approved fact |
| 8 | REMOVED fictitious `(214) 555-0199` from dead `faqs` export → verified (214) 377-9729 + neutral availability wording | `data.ts:1373`; `faqs` imported nowhere; never in dist (grep-verified) | approved fact |
| 9 | Verified contained: `founded 2014` PLACEHOLDER never emitted (no foundingDate, absent from dist); neighborhood geo is Richardson-plausible; studio geo explicitly approximate Deep Ellum | `schemas.ts`, `data.ts:840`, dist grep | approved fact |
| 10 | Hold intact: noindex/nofollow, empty sitemap, AI-crawler robots, per-route meta, Bookly handoff; lint + accessibility + consent gates pass | dist/, scripts | approved fact |
| 11 | Competitor gap: Deep Ellum/Dallas studios show rates, minimums, deposit policies upfront — already matched with $75/hr + 2hr min + FAQ; no competitor text copied, no terms invented | Pricing/FAQ pages | approved fact |

## Owner questions (unknowns — kept out of copy)

- Studio hours; founding year; deposit/cancellation/reschedule terms; whether any aggregate rating may be stated; GBP access (cutover checklist in SOT).
