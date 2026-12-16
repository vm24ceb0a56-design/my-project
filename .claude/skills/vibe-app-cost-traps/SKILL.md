---
name: vibe-app-cost-traps
description: Pre-launch check for the five ways a vibe-coded app runs up a huge bill or lawsuit with zero users — uncapped hosting bandwidth, missing alt text and keyboard access (ADA suits), Supabase/Firebase tables open to anyone (RLS off), texting people without written consent (TCPA), and cloud jobs with alerts but no spending cap. Use before launching or deploying a site or app, or when asked "can this cost me money / get me sued?". For a full security and compliance audit use charles-app-audit.
metadata:
  source: The five risks from @adilet.fndr's Instagram reel Ddi5_OkoiDa ("Your vibe-coded app can cost you $100,000 with zero users"). His own fix-all prompt is DM-only and not included; figures below are the reel's.
---

# Vibe-app cost traps

Check all five against the project's real code and config. Fix what you can; for each, report pass / fixed / needs the owner (with the exact console page to open). Read the matching part of `charles-app-audit` for details: `references/abuse-and-bills.md`, `data-access.md`, `messaging.md`, `stores-and-accessibility.md`.

1. **Hosting bandwidth has a cap.** Usage-billed hosts (Netlify, Vercel, Cloudflare paid tiers, Firebase Hosting) charge per GB over the plan — the reel's static site got a $104,500 invoice. Set the host's spend limit or usage pause, put big files behind a CDN, compress images, and rate-limit or block hotlinking of large assets.
2. **People with disabilities can use it.** Every meaningful image has alt text (decorative ones `alt=""`), every action works by keyboard with a visible focus ring, form fields have labels. Over 5,000 ADA web lawsuits were filed last year, many against small companies.
3. **The database isn't open to anyone.** The Supabase anon key (or Firebase config) ships in the page's JavaScript, so with RLS off anyone can `curl` every row (CVE-2025-48757; ~10% of vibe-coded apps). Enable RLS on every table, add policies scoped to `auth.uid()`, and test with the anon key that other users' rows come back empty. Firebase: rules not `allow read, write: if true`.
4. **No texts without written consent.** Texting a waitlist or users who didn't give prior express written consent is $500 per text under the TCPA ($1,500 if willful) — 10,000 texts is $5M. Collect consent with an unticked checkbox and its exact wording stored, honour STOP, respect quiet hours, and rate-limit any endpoint that sends SMS.
5. **Cloud spend has a hard cap, not just alerts.** Budget alerts only notify; a runaway loop or crawler keeps billing (the reel's startup hit $72,000). Set hard limits where they exist (API quotas, max instances, provider spend caps), bound every loop and retry, and add a kill switch for jobs. Alert at 50/90/100% elsewhere.

Never change billing settings or send messages yourself: tell the owner exactly what to set and where.
