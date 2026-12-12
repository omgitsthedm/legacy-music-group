# December 11 · Studio tour and Google reviews in production

The reviewed studio tour was published at 6:10 p.m. Phoenix time. The Dallas, lounge, session-booking and music excerpts each opened the individual Google review for Legacy and matched its text. All 122 marked booking links and all 240 email links across the 38 public pages address `mz@legacymusicgroup.com`. Both interactive Music and Voice booking choices address the same inbox.

Netlify site `d04515bf-0eb2-45ae-b71b-2a08dc92391a` published deploy `6b1c9ef66fd0162f52409e17` from source `c296b26e83444b2c33a6906146967153f3f46e87`. The production artifact SHA-256 is `b3174f2a858f6a0dd84c4bda41b1dfec570f00dc0691df9374d538fb77a596fc`. All 38 live page bodies matched the artifact. Netlify recorded one production publication and zero hosted previews. [Deployment](https://app.netlify.com/projects/legacy-music-group/deploys/6b1c9ef66fd0162f52409e17) · [Source checks](https://github.com/omgitsthedm/legacy-music-group/actions/runs/48910858399)

The custom domain forwarded to the Netlify address before and after this release. All 38 destination pages returned an HTTP `X-Robots-Tag: noindex, nofollow`. Direct HTTPS tests against two Netlify endpoints returned a certificate name mismatch for the custom domain. Netlify's certificate lookup returned no certificate record. The remaining domain work is a direct web DNS connection and a valid custom-domain certificate. The detailed local receipt is `../evidence/production-release-2026-12-11-studio-reviews.json` in the canonical client folder.

## December 11 · Earlier local studio preview

[Full tour](http://127.0.0.1:52768/) · [Little Fight footer](http://127.0.0.1:52768/#site-credit). Local review only. The opening reads “Record in Deep Ellum.” One upright typeface carries each headline. The tour uses studio photographs, two flat patch leads and a graphic drawn from acoustic blocks. The original animated agency tugboat links to Legacy’s published case study. Booking still goes directly to the studio email.

The 38 public routes passed four layout widths. The two cords cleared each other and the captions at eight widths. All 50 Chrome checks and 21 backend tests passed. Native macOS WebKit verified the scroll in both directions. Desktop and phone recordings, including the footer, are in `_qa/website-audit/print-tour/`.

## Earlier local preview of the studio property

[Open the studio tour](http://127.0.0.1:52768/). The first photograph looks across the empty Control Room A. The patch leads continue through the B Room, vocal booth, lounge and rack. The last photograph opens from the mixing desk to the view from the back of the studio. Both Control Room A photographs are proportional resizes of the client’s originals. The reduced-motion version shows both views as stills.

Public pages now use room and equipment photography, including the engineer biographies. Email session inquiries still go to the studio. The 38 sitemap pages passed the portrait-reference check. All 45 Chrome checks and 21 backend tests passed. The desk, pullback, wide view and reverse were verified in macOS WebKit. Desktop, tablet and phone screenshot evidence and the two scroll recordings are in `_qa/website-audit/property-tour/`. No deployment.

## Superseded local study · Cable-led listening sequence

[Full local preview](http://127.0.0.1:52768/) · [Playback chapter](http://127.0.0.1:52768/#listen-back). No hosted preview, production release, message, or booking.

The opening headphone study, B Room, microphone, second take, desk and shared playback form one continuous scroll. Two drawn patch leads travel behind the actual room prints, advance and reverse with the visitor, and terminate at the playback sockets. The finish pulls back from one listener to both people in an archived studio photograph. The headphones are an explicitly captioned line illustration; the wide frame is the original photograph. Source and crops are documented in `scripts/editorial-asset-provenance.json`. Reduced motion, Pause, data saver and no JavaScript retain both pictures. All session inquiries still use the studio email.

Verified the local build, 44 installed-Chrome tests and 21 backend tests. Confirmed the close-up, pullback, wide frame and return in macOS WebKit. Chrome phone/tablet checks used simulated viewports. The final mobile lab run scored 85 performance and 100 each for accessibility, best practices and SEO. Both dependency audits returned zero findings. Local recordings, comparison screenshots and checks are in `_qa/website-audit/cable-story/`. Earlier candidates below remain historical.

## December 11, 2026 · A recording session · current local preview

[Start in the B Room](http://127.0.0.1:52768/). Follow a song or a script through the microphone, Control Room A and the headphones. The choice carries through to the studio email. The single illustrated patch lead sits beside the real rack. Visitors who play the piano can hear their phrase again at the end of the music path. No microphone is used and nothing is saved.

The local build passed 39 installed-Chrome checks and 21 backend tests. Native macOS Safari reached the voice-specific email link. Automated accessibility checks found no violations across the four scenes at desktop, tablet and phone sizes. The local mobile Lighthouse run scored 85 for performance and 100 for accessibility, best practices and SEO, with a 3.8-second largest contentful paint. The film, screenshots and measured results are in `_qa/website-audit/recording-journey/`. Nothing was published. Earlier entries below describe previous versions.

## December 11, 2026 · Patchbay transition · earlier local preview

[See the cable in the studio](http://127.0.0.1:52768/#studio-patch). The edge stripes from the earlier local candidate are gone. Home, Music, Spoken Word and Studio now use an original rendered patch lead based on the studio rack photograph. The loose end seats as the visitor scrolls. Paused motion and data saver keep a still. Booking stays by email.
The local build passed 37 Chrome browser tests and 21 backend tests. The B Room link also worked in installed macOS Safari. The browser recording and desktop, tablet and phone views are in `_qa/website-audit/patch-lead/`. Nothing was published.

## December 11, 2026 · Walking through the studio · local preview

[Current local homepage](http://127.0.0.1:52768/). The daylit control room opens the homepage. Two patch leads follow the visitor past the B Room piano and session selector to email booking. The microphone photograph links to the vocal booth. Music, Spoken Word and Studio carry the same visual direction. The eight keys synthesize their notes only after a visitor plays one. Reduced motion keeps the leads still.

The actual cable reference is visible in the upper right of `public/images/outboard-rack-960.webp`. The drawn leads in this candidate are intentionally graphic and still need visual review against the plugs and hanging slack in that photograph. The production website is unchanged. The scroll film, desktop and phone views, and local checks are in `_qa/website-audit/room-lights/`. Verified all 36 installed-Chrome checks, 21 backend tests, both dependency audits and native Safari navigation to the booth. The local mobile Lighthouse run scored 85 for performance and 100 for accessibility, best practices and SEO, with zero layout shift.

## December 11, 2026 · Control Room A · local preview

The homepage section previously titled “Recording. Mixing. Mastering.” now uses the original outboard-rack still from Legacy’s studio tour. The only caption is “Control Room A,” beside the equipment list. The photographed indicator lamps and amber meter brighten once as the image enters view. Reduced motion, Pause, and JavaScript-free browsing show the original still. The illustrated panel in the previous entry has been retired from the candidate.

Review at [the local Control Room A section](http://127.0.0.1:52768/#control-room). Production is unchanged. The current local build passed the full verification suite, 32 installed-Chrome browser checks and both dependency audits. The responsive crops were checked at 320, 390, 768 and 1440 pixels. Screenshots, a motion clip and check results are under `_qa/website-audit/control-room/`.

# Legacy Music Group — local website audit candidate

**Review at http://127.0.0.1:52768/ — not published.** Worktree `work/legacy-audit-design-20261210`, based on `684c8cf`. Claude’s separate preview at port 52767 and the canonical dirty checkout remain intact.

- Preserved the warm linen/sage/clay palette, DM Serif Display/Bricolage, real studio imagery and email-only booking. Replaced generic homepage/Music/Spoken Word language with specific studio services and session information; corrected phone/payment FAQ contradictions and retired-logo image references.
- Added one coherent hardware panel: pop-filter mesh, tape reels, console faders, meter and tubes. It follows scroll, supports pause/reduced motion, and shares the existing walnut chassis, labels, buttons and textures. No autoplay sound or invented equipment claims.
- All 38 public routes now contain their actual React content, page metadata and structured data before JavaScript. Browser hydration preserves the existing CSP. Corrected photo dimensions/srcset widths, added 24 smaller photo derivatives, deferred the below-fold session image, and cached self-hosted fonts/materials. Gear keeps its inventory list without product-sale markup.
- Google Maps publicly matched the studio name, 2815 Main St Suite A, Dallas TX 75226 and website. Contact links use the verified Google CID and an exact-address Apple directions link. Apple’s coordinate-only link resolved to the neighboring address; the replacement preserves the correct destination. This is not verification of a claimed Apple business profile. No listing/account/DNS changes.
- Validation: full `npm run verify` passed, including 21 backend tests and 168 protected source/media hashes; 30 installed-Chrome browser checks passed, with all 38 routes at 390/1440 widths, keyboard/gallery/consent/pause and no-JavaScript coverage. Native Safari homepage, Music/Voice selector and Spoken Word navigation inspected. Both dependency audits: zero findings. Metadata/schema/internal-link checks passed across 38 pages. Local crawler-UA GETs contain real content; they do not prove actual indexing or AI recommendations.
- Mobile Lighthouse connector snapshots: home 94, Music 93, Spoken Word 94, Studio 93; accessibility/best-practices/SEO 100 on all four, CLS 0. Local lab tests, not production field metrics or ranking scores. Prior port-52767 preview is intentionally noindex, so its SEO score is not a valid improvement comparison. Evidence: `_qa/website-audit/verify-final.log`, `browser-completed.log`, `page-checks.json`, `lighthouse-mobile-summary.json`; screenshots in the same directory. Previous published baseline hashes remain in `scripts/design-baseline.json` under `studioHardwareAudit`.
- Live AI-search baseline: Google AI Mode recommended Legacy first for “recording studio in Deep Ellum Dallas for music and voiceover” and cited the main domain. This was one signed-in agency-account snapshot, not a representative ranking, not a ChatGPT test, and not an outcome of this unpublished candidate. Record: `_qa/website-audit/ai-search-snapshot.json`.
- The full Lighthouse CLI diagnostic after the image/cache fixes scored home performance 92, accessibility 100, best practices 100 and SEO 100; LCP 3.1s and CLS 0. The connector snapshots above use their own lab configuration.
- No commit, push, hosted preview, deployment, real inquiry, booking, charge or email. Publication requires review of this local candidate; the published release below remains unchanged.

# Legacy Music Group — warm studio-material release

## Published December 10, 2026, 3:39 p.m. Phoenix

- Owner-approved warm preview published once to exact site `d04515bf-0eb2-45ae-b71b-2a08dc92391a`.
- Deploy `6b1b2a0285b9527f0835ce2b`; application source `8a8e41bd66840646546326a22eb26279376813bb`; artifact `11612d5be464b8642ceb9a5ff1ab81395eed5e1255f5c8f39dad1a6a39cce502`.
- Current visual contract: linen, sage and clay; walnut ink; amplifier grille and microphone mesh; DM Serif Display and Bricolage; layered studio photographs; native scroll and functional Music/Voice selector. The rotating-record version below is historical.
- Production validation: 21 backend tests and 27 local browser checks passed; 139 protected design/media files match; both dependency audits found zero vulnerabilities. Eight affected live browser checks passed at phone, tablet and desktop widths, including theme synchronization, scroll depth, keyboard dial, gallery, pause motion and no canvas/WebGL load.
- All 326 static-file comparisons across the live alias and immutable release match. Native installed Chrome verified the homepage, Music, Spoken Word and email-only session page from the public domain. Links use `mz@legacymusicgroup.com`; public copy does not name the individual.
- Existing public-domain forwarding still ends at the Netlify alias. This design publication is not a direct-domain DNS cutover. No account/DNS change, real booking, charge or outgoing email was made.
- Source is preserved on GitHub `master` and the release worktree; unrelated canonical working changes remain untouched. One production deployment; zero hosted previews. Receipt: `../evidence/production-release-2026-12-10-warm-materials.json`.

Everything below is retained release history; use the current warm design and the exact release identity above.

# Legacy Music Group — current approved release

## Published December 10, 2026, 4:02 a.m. Phoenix

- Exact site d04515bf-0eb2-45ae-b71b-2a08dc92391a; production deploy 6b1a86d0f36463e5542195a1; source master 055beccf3dbe9e9a42558e3b4de6d71c9b0c710e; artifact b0c1fdefe8fb6dff4c59821dd40b89ec6e453380ade00395b90cdedf52923c43. One production deploy, no hosted preview.
- Production verify and 27 browser tests passed; 18 live route/device views passed; live release marker matches the local artifact. Public pages and metadata refer to the studio and link to mz@legacymusicgroup.com.
- Registrar check: Porkbun still reports “pending transfer from losing registrar (001)” submitted December 8 at 06:54:09 UTC. The registry still lists GoDaddy and ns41/ns42.domaincontrol.com. The main domain currently forwards through the old host to Netlify; this is not a direct-domain cutover. Porkbun is configured to move DNS after the transfer. Do not create a reciprocal Netlify redirect.
- Receipt: ../evidence/production-release-2026-12-10-brand-film.json. No DNS, account, booking, payment or outgoing email mutation was made for this design release.

## December 10, 2026 brand-film candidate

David approved the working local version and explicitly authorized publication. Current design: black vinyl and amber label drawn from LegacyHD_h264.mov, warm white DM Serif Display with Bricolage Grotesque, real studio imagery and reviewed source-photo retouches, one shared header/photo/button/footer system, native scroll, dimensional record, functional Music/Voice dial and reduced-motion alternatives. All public session requests go to mz@legacymusicgroup.com.

Canonical code and property identity resolve through agency `project-context`: omgitsthedm/legacy-music-group, production branch master, Netlify site d04515bf-0eb2-45ae-b71b-2a08dc92391a, public https://legacymusicgroup.com. Netlify Git builds stay ignored; upload the verified exact-site production artifact once. Existing source/media/CSS hashes and previous design histories are preserved in scripts/design-baseline.json. The release receipt records the resulting deploy and artifact identity.

Validation before production: full verify passed (21 backend tests), 27 installed-Chrome browser checks passed across all 38 routes, four affected theme/dial checks passed after the final synchronization fix, native Safari visual and Voice-route checks passed. Full and production dependency audits report zero findings. No real email, booking or charge was created during testing.

Everything below is historical evidence and may contain superseded design or domain status.

# Legacy Music Group — original design restored, real-studio refresh and premium overhaul approved

## December 8, 2026 premium "lit rooms" overhaul (branch `redesign/real-studio-2026-12-08`, not yet committed or released)

- Brief from the agency owner, after the refresh below: the refresh "feels like 2014"; the bar is the Between the Grain preview (cleaned-up images with individual highlights, clean framing, lighting, story-scroll animation with images coming into play, calls to action throughout, a premium feel), with Legacy's own branding, the browser matching the page colour, and two typefaces that feel unique to Legacy. Colours, images, hardware and lighting come from the studio video itself.
- Colour: sampled from the tour frames. Ink `#0c0a12` / `#15111c`, B Room violet `#2a1657` and `#170b32`, ISO booth red `#4a0d13` (hot `#c7221b`), lounge plum `#3a1540` (orchid `#ab74d2`), cream `#f2e9da`; gold `#f2b11f` stays the accent. `src/lib/page-theme.ts` sets `--page` on `<html>` and the `theme-color` meta so the browser chrome follows each section.
- Type: Bricolage Grotesque (variable; display at optical size 96, body at 14) and Fraunces italic (`.font-voice`) for one spoken line per section. Both are self-hosted latin subsets in `public/fonts/` (preloaded from `index.html`; the CSP no longer allows Google Fonts).
- Imagery: `/tmp`-free pipeline recorded in `_qa/2026-12-08-premium/build-images-v2.sh` (graded stills, high-resolution crops of the studio's own photographs: lounge, plaques, the Mac Miller "Swimming" award, the owner on the Deep Ellum rooftop; Apple Vision `VNGenerateForegroundInstanceMaskRequest` lifts the mic, outboard rack, piano and plaque to transparent `cut-*.webp`). `Frame.tsx` gives arch, pill, round and soft lit frames with an optional gold ring.
- Home: hero with the lifted mic; a pinned five-room walk (Main Street door, Control Room A, ISO booth, B Room, lounge) where each room slides over the last and the page colour changes with it; "Made here" cream chapter with the plaque; rates; the people; voices; the booth as the closing call to action. Lenis drives smooth scroll on fine-pointer, motion-welcome screens and shares GSAP's ticker; the walk pins only at ≥1024px and ≥620px tall, otherwise rooms flow with native `animation-timeline: view()` reveals.
- Every page: `Dock.tsx` docks "Book a session" + the phone number bottom-centre after the opening screen and steps aside for the footer; the analytics prompt moves up by `--dock-h` on phones. `PageOpener.tsx` opens Studio, Services, Pricing and Engineers; service, engineer and journal pages get lit frames and the new type; pricing tiers are a ruled rate sheet instead of four cards.
- Every inner page is built on the system: journal (ruled rows, lit lead), FAQ (sticky opener + ruled accordion), gear (numbered ruled categories), events, reviews, contact, neighborhoods, policies, privacy, terms, booking, a red 404 (`NotFound.tsx`, noindex); service, engineer and journal detail pages close with `CloseCall.tsx` (the booth, a lifted mic and one spoken line). `Footer.tsx` closes with "Record your legacy." and carries `MotionToggle.tsx`, a visitor pause/resume control stored in `localStorage` (`legacy-motion`) and mirrored as `data-motion-paused` on `<html>`; `src/lib/motion.ts` folds it into `reducedMotion()` so Lenis, the home walk, ScrollReveal and the CSS reveals all honour it. Routes cross-fade (`.page-enter`, 0.7s expo) and the route loader sits above the fold so the footer never shifts in. The mobile menu is a numbered stagger list; the dock hides while it is open (`data-menu-open`).
- Static documents: `scripts/prerender-meta.mjs` rewrites `./fonts/` to root-absolute and adds a `modulepreload` for each inner page's chunk plus a `preload` of its opening photograph (`routeHints`).
- Icons: `favicon.ico`, `icon-32/180/192/512.png` and `site.webmanifest` are the gold soundwave on ink `#0c0a12`.
- Lighthouse (mobile, throttled, static preview): home performance 80 / accessibility 100 / best practices 100 (SEO 69 because the preview host is noindex); CLS 0 on home and inner pages. LCP ≈5s under throttling comes from the single-page bundle; a server-rendered shell would be the next step if it matters.
- Device pass: iPhone 17 and iPad Pro 11 simulators (Safari): hero, walk rooms (native reveals, no Lenis on touch), numbered menu, dock, inner pages.
- Gate and tests: `scripts/design-baseline.json` re-recorded as `premiumOverhaulApproval` (85 files, prior hashes retained); `tests/browser/preserved-site.spec.mjs` expects five `.pin-spacer`s under motion. Evidence: `../_qa/2026-12-08-premium/` screenshots at 390, 768, 1024 and 1440.
- Still open with the owner: the roster and ownership copy question noted under the refresh below.

## December 8, 2026 real-studio refresh (branch `redesign/real-studio-2026-12-08`, not yet released)

- Brief from the agency owner: base the visuals on the studio's own video at legacymusicgrp.wpengine.com, keep the modern feel, use the important images only, no video.
- Every AI-generated image (`about-studio-wide`, `engineer-1..4`, `hero-studio-dark`, `studio-*`) and the five stock session videos were removed. `public/images/` now holds stills from the studio's two tour videos (B Room, Control Room A, ISO booth, lounge, mural hallway, front door, outboard rack), the four team photographs, the gold-waveform logo and a social card; `src/lib/studio-images.ts` catalogues them with dimensions and alt text.
- Page layouts were set around the photographs (home, studio, services and service pages, engineers, journal, pricing, contact, FAQ, gear, reviews, events, neighborhoods); shared `FaqList`; nav, footer and quickbook share the page gutter. Typography, palette, pill controls, hero entrance and pinned gallery are unchanged in character.
- Fixed a live copy bug: neighborhood headlines read "Recording for Recording for Recording for …".
- `scripts/design-baseline.json` re-recorded with `realStudioRefreshApproval` (prior hashes retained). Evidence: `../_qa/2026-12-08-real-studio/` screenshots at 390, 768, 1024 and 1440.
- Open with the owner: the site's team roster (Matthew Medlock, Ray Dallas, Wayne, Terry) differs from the live booking catalog's staff; "run by Matthew Medlock" copy versus the handoff naming Mike Ziemer. Copy was left unchanged pending that answer.

## October 9, 2026 restoration

The owner rejected the October 9 redesign and ordered the preceding version restored. Netlify production was restored to `6ac795afb6dbbe1ac131f88c` at 09:35:46 UTC on October 9, 2026. The restored homepage, JavaScript and CSS match the canonical checkout's prior dist byte for byte.

- Site ID: `d04515bf-0eb2-45ae-b71b-2a08dc92391a`.
- Host: `https://legacy-music-group.netlify.app`; no custom-domain aliases.
- GitHub: `omgitsthedm/legacy-music-group`; production branch `master`; repair branch `fix/preserve-design-2026-10-09`.
- Repair checkout: `/Users/davidmarsh/Desktop/Project Upgrades/legacy-music-group/preserve-design`.
- Canonical checkout: `/Users/davidmarsh/Code/LiFi NYC/Clients/Legacy Music Group/legacy-music-group`; its 15 preexisting status entries are preserved.
- Original source was recovered from the pre-rebuild Git tree plus the already-published runtime changes in the canonical working tree. A fresh build reproduced the old JavaScript and CSS exactly before any maintenance edits.
- Original CSS SHA-256: `36ed0c2d8cfa2399f18cddeefd34dd17e82d4002401dc9fda70744beedc67347`.
- Original baseline is 35 routes and a 404. Layout, content, assets, typography, colors and GSAP motion are unchanged by the repair.
- Nonvisual repairs: mobile menu focus/Escape/Tab behavior, close-on-home navigation, removal of a nonexistent SearchAction and wrong logo metadata, removal of the development inspector and unused functions package, compatible dependency patches, deterministic checks and manual exact-site release controls.
- Full audit: 13 findings before, 6 build-only Tailwind-chain findings after compatible fixes; zero production-dependency findings. No forced styling/compiler migration.
- This duplicate host remains noindex. Booking uses `https://legacymusicgroup.com/service-plus/`; contact uses `/contacts/` plus the existing studio phone/email. WordPress, DNS, billing and marketing publication remain unchanged.
- Evidence: `../evidence/original-design-restored.json`, `restored-original-parity.json`, `recovered-source-provenance.json`, `recovered-build-parity.json`, and the `preserve-design-*` validation files.

The earlier Astro/LFNYC rebuild and marketing package are rejected history. They are not the current site's design, metrics or release evidence.

## Current verified publication

- **December 9, 2026 (later):** production deploy `6b18fec2417250f808cdafc8` of `master` `0072a86` (draft `6b18fe9d98e5c6450303dc3a` verified first); artifact `70e9f1ed…`. `/book` is a prerendered 200 document; the build adds forced rewrites so every prerendered page answers at its canonical no-slash address instead of a 301 to the slash form; the sitemap lists the same canonical URLs; former WordPress `/recording-studio/`, `/courses/*`, `/product-category/*`, `/product-tag/*` redirect. Receipt: `../evidence/production-release-2026-12-09-canonical.json`.
- **Old systems fully archived (December 9, 2026):** private archive `~/Library/Application Support/LFNYC/private/legacy-archive/2026-12-09/` (never copy into Git) holds WP Engine full backups of production (37,181 files incl. fresh database, unzip-tested) and staging, all 324 original media files (byte-identical to the backup), a restore-tested dump of the native Netlify Database, and a git bundle of this repository; `ARCHIVE-MANIFEST.json` lists checksums and restore steps. A checksum-verified second copy sits in the client's Desktop folder (`~/Desktop/LiFi NYC/Clients/Legacy Music Group/Archive/Old systems backup 2026-12-09 (private)`, synced by iCloud Desktop). The fresh Dec 9 WordPress database matches the Dec 8 import for every business table (last booking activity Dec 6), so the native site holds all booking data. The site loads nothing from WP Engine, GoDaddy or old hosts. Staged Porkbun records `booking`, `ftp`, `stage` (WP Engine), `email` and `_domainconnect` (GoDaddy) are now inert TXT `retired-2026-12-09`, so deleting WP Engine or GoDaddy leaves no dangling records. WP Engine still carries the domain's redirect until the Porkbun transfer lands; delete it only after that, with action-time confirmation.
- Committed, not yet published: `4cad489` keeps imported Bookly holds without a catalog service (the December 26 "LEGACY LIVE ALBUM" session) visible in the studio booking list. `93a3050` lets studio cancel/block work from the Netlify address (they required Origin = the public domain, which still redirects to Netlify, so every write was rejected) and stops sign-out (500) and later sign-ins from failing once an audited action exists (audit rows reference the session; sign-out now expires it, cleanup skips audited sessions). Both can ship before the cutover; the mail key and checkout settings need a later release.
- Domain transfer timing: registry status "pending transfer" since 2026-12-08 06:54 UTC; GoDaddy auto-releases after five days (about 2026-12-13 06:54 UTC) unless Matthew accepts sooner or rejects. Porkbun's transfer is set to move DNS to Porkbun's staged zone when it completes, so no manual nameserver change is needed. Resend verification records exist only in that staged zone.
- Mail DNS (staged at Porkbun, live on cutover): SPF `v=spf1 include:_spf.google.com ~all` and DMARC `v=DMARC1; p=none;` added; `ftp` and `stage` now point at `wp.wpenginepowered.com` (the same WP Engine addresses they reach today) instead of the Netlify apex. WordPress (Bookly, WooCommerce) still sends as `info@legacymusicgroup.com` through WP Engine without SMTP, so SPF stays soft (`~all`) and DMARC stays at monitoring. Google Workspace DKIM needs a Workspace admin. GoDaddy's `_domainconnect` CNAME is harmless and was left (Porkbun's delete needs a browser confirm). The domain is in Matthew Medlock's GoDaddy account, not LFNYC's.
- **December 9, 2026 (UTC):** production deploy `6b18f5a5f23f5ed8ecc4f78f` of `master` `ce36c82` (premium "lit rooms" overhaul) published to site `d04515bf-0eb2-45ae-b71b-2a08dc92391a`; artifact `d0e9b2c6…`; nine functions; production release mode (index, canonical `https://legacymusicgroup.com`). Receipt: `../evidence/production-release-2026-12-08-premium.json`.
- Custom domain: `legacymusicgroup.com` and `www` are attached to the site (SSL not yet issued). DNS still lives at GoDaddy (`ns41/ns42.domaincontrol.com`) and points at WP Engine, which redirects to the Netlify host. The registrar transfer to Porkbun (order 12921008) is pending; Porkbun's staged zone already carries the Netlify A record, the `www` CNAME and the Google MX records. Cutover is either editing the GoDaddy apex A and `www` records to Netlify now, or letting the transfer complete. Checkout stays gated (`LEGACY_CHECKOUT_ENABLED=false`) until domain and mail are confirmed.

Previous record (October 9, 2026):

- Application source: `a678f61af6ea6d314f8309f16a6d00869cab6d44` (PR #18, merged).
- Production deploy: `6ac8bba15461611aa56c8f05`, ready and published at 2026-10-09T10:02:11.241Z.
- Immutable production: https://6ac8bba15461611aa56c8f05--legacy-music-group.netlify.app/.
- Review alias: https://lfnyc-audit-2026-10-09--legacy-music-group.netlify.app/; deploy `6ac8bb58e900330f03b81466`; identical artifact, unpromoted review mirror.
- Publish-tree SHA-256 excluding release.json: `92b068802262cf692c5a804f101f904703fa556a9d0064cb34506a942f60b247`.
- Local and production Chrome suites: 13 passed each. Every public file (82) matches local bytes across both production URLs and both review URLs.
- Final proof: `../evidence/preserved-final-provider.json`, `preserved-production-parity.json`, `preserved-review-parity.json`, `preserve-design-browser-production.txt`, and `production-release-archive.json`.
- The publication record is followed only by documentation changes; the release marker retains the tested application-source SHA. Do not redeploy documentation.

## December 10, 2026 — owner-directed email session requests

Mike requested that visitors email mz@legacymusicgroup.com for sessions instead of calling. Public booking buttons now open a pre-addressed email; /book remains a useful email-booking landing for old links. Contact page no longer offers an unverified form delivery path. Phone prompts are removed from visitor navigation, homepage, footer, events and FAQ; email/contact schema and metadata agree. Session email intent records Contact, not InitiateCheckout. Backend bookings, existing records, confirmation lookup and admin tools are retained. No real booking, payment or email was created during QA.

Validation: full verify (21 backend tests), 18 installed-Chrome browser checks including all 36 routes, 320/390/768/1440 booking layouts, keyboard navigation, accessibility and consent passed. Production dependency audit is clean; full audit retains seven previously documented moderate build-only findings. Design review retains typography, composition, motion, color and detail above 8/10 with no new assets or design direction. Protected hashes retain previous values and record only the explicit owner-approved contact change.
