# Ad measurement

Everything needed to run Meta ads is built and waiting. The owner hands over
one ID; there is no tagging project.

Nothing is on. `VITE_META_PIXEL_ID` is unset, so no Meta script loads, no
request is made to an ad network, and visitors never see the ads choice.
Like analytics, ads measurement only runs on the future production host —
never on the noindex preview.

## What is already wired

A delegated click listener in `AnalyticsConsent.tsx` translates studio
actions to Meta standard events:

| What someone did              | Meta event         |
| ----------------------------- | ------------------ |
| Opened the booking page       | `InitiateCheckout` |
| Tapped the phone number       | `Contact`          |
| Tapped the email address      | `Contact`          |
| Viewed any page (opted in)    | `PageView`         |

### The conversion is the booking handoff

Booking happens on Legacy's external booking page, which will never fire
this pixel, so the **`InitiateCheckout` on the handoff click is the event
the ad account optimises on**. It carries no parameters at all. Contact and
booking details are never sent by this site.

Ads measurement is a separate opt-in from analytics with its own consent
record, default off. It runs only on legacymusicgroup.com public routes,
and stays off under Global Privacy Control, automated browsers, QA
sessions, and the Netlify preview.

## Turning it on

1. Events Manager → Data sources → copy the Pixel ID.
2. Netlify → this site → Environment → set `VITE_META_PIXEL_ID`, then
   redeploy (the ID is baked in at build time). Ads activate on the
   production host after the domain cutover; the preview stays dark.
3. In Events Manager → Test events, allow ads measurement on the live
   production host, open the booking page, and confirm an
   `InitiateCheckout` event arrives.

To turn everything off again, remove the variable and redeploy.
