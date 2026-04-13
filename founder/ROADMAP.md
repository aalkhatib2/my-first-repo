# Voltiq — roadmap & status

Last aligned with app in repo. Update checkboxes as you ship.

## Shipped (MVP core)

- Wizard: location & utility → home (size, AC, month, water heater) → appliances
- **Homeowner / Renter** — affects AI tips and renter-safe product links
- Optional **bill photo** → OCR-assisted fill (via server-side Anthropic)
- Results: **chart**, **interpretation** copy, **share** (OS share or clipboard)
- **Email field** after results → `POST /api/subscribe` (logs only until you wire ESP)
- **AC upgrade** CTA when central AC + aging buckets; HVAC research links
- **Solar** CTA for homeowners; informational links (swap when lead programs approve you)
- **Amazon Associates**-style search links under tips (`affiliate.js` + tag env)
- **Disclaimer** page
- **API key server-side** — `/api/anthropic-messages` (Vite dev proxy + Vercel)

## Next up (highest leverage)

1. **Deploy** — Vercel (or similar): set `ANTHROPIC_API_KEY`, build `voltiq-app`, output `dist`
2. **Real email** — Connect Resend / Mailchimp / Loops to `/api/subscribe`; send HTML summary or link
3. **Tracked links** — Replace solar + HVAC URLs after affiliate/lead onboarding

## Then harden

- Rate limits or abuse checks on `/api/anthropic-messages` and `/api/subscribe`
- Smoke / E2E test: full wizard → results
- If you email at scale: **consent + unsubscribe** (CAN-SPAM–style)

## Ideas backlog

- Smart thermostat **Yes/No** question
- Landlord / SMB-specific flows or messaging
- Regional callouts (e.g. utility peak programs) where you can maintain data
- Analytics funnel + error logging (e.g. Sentry)

See also technical notes in `[../voltiq-app/README.md](../voltiq-app/README.md)` (“What’s next” section).

## Roadmap

### Now — v1 (MVP)

- 3-step wizard (zip + utility → home → appliances)
- AI-generated personalized cost breakdown
- Donut chart + ranked appliance list
- 3 savings tips per result
- Dark mode UI

### Soon — v1.5 (Accuracy + Revenue)

- Actual bill input field (anchors AI to real total → ~95% accuracy)
- AC unit age question (biggest source of estimation error)
- Gas vs electric water heater toggle
- Month/season selector (FL bills swing $50–70 seasonally)
- Affiliate "Fix it →" buttons under each tip card
- Email capture after results ("email me my monthly breakdown")

### Later — v2 (Growth)

- Bill photo upload — OCR reads kWh, rate, and charges from real bill
- Shareable breakdown card for TikTok / Twitter / Instagram
- Monthly bill tracker — compare month over month
- Voltiq Pro ($4.99/mo) — history, what-if simulator, PDF report
- Expand to all 50 US states (all major utilities)

### Big swings — v3

- TECO / FPL white-label partnership
- Neighborhood comparison ("your bill is 23% above similar homes in 33637")
- Smart meter API integration (real usage data, no questions needed)
- Y Combinator / Techstars Energy application

# [ROADMAP.md](http://ROADMAP.md)

> The road from a Tampa townhouse to a utility contract.

---

## Where this ends up

A white-label AI energy advisor embedded inside every major US utility's customer portal. TECO. FPL. Duke. Con Edison. PG&E. One contract pays more than a year of affiliate revenue. That's the destination. Here's how we get there.

---

## Stage 1 — Prove it works

**Right now. Free. Florida only.**

Ship the most accurate free electricity tool that exists. Get real TECO customers using it. Get their bill number right. When someone shares their breakdown on TikTok and says "this is scary accurate" — that's the proof.

**What ships:**

- Bill anchor (user enters real bill → AI calibrates to exact number)
- AC age + water heater type + month selector
- Affiliate tip cards with "Fix it →" buttons
- Email capture after results
- TECO Prime Time Plus CTA — always shown, always tip #1

**Done when:**

- 1,000 real users
- Accuracy ≥ 95% when bill is entered
- First affiliate dollar earned

---

## Stage 2 — Build the growth engine

**Month 2–4. Still free. Start charging for Pro.**

The free tool is working. Now we make it spread itself.

**What ships:**

- Bill photo upload — user snaps their bill, AI reads the numbers directly → 96–97% accuracy
- Shareable breakdown card — "My AC costs $88/month 😳 | [voltiq.app](http://voltiq.app)" — one tap to TikTok
- Monthly bill tracker — users come back every billing cycle to compare
- Voltiq Pro at $4.99/mo — history, what-if simulator, PDF reports, priority tips
- Expand to all major Florida utilities + top 10 US utilities nationally

**Done when:**

- 10,000 users
- $2,000/mo revenue
- Bill photo live
- 500 email subscribers

---

## Stage 3 — Get in the room

**Month 4–8. First enterprise conversations.**

You can't walk into a utility with 500 users. You can walk in with 10,000 TECO customers, a 4-minute average session, and a 95% accuracy claim. That's a different conversation.

**What ships:**

- Neighborhood comparison — "Your bill is 23% above similar homes in 33637" (This is the feature that makes utilities call us, not the other way around)
- Green Button Connect — user authenticates with their utility account, Voltiq pulls real interval data, no wizard needed, ~99% accuracy
- National coverage — all 50 states, all major utilities
- Press coverage locked in — Tampa Bay Times minimum, ideally national energy trade press

**The pitch to TECO:**

> "X,000 of your customers are already using Voltiq. Average session is 4+ minutes — higher engagement than your own portal. We'd like to embed this inside your customer experience as a white-label tool. You get the transparency wins and the customer satisfaction lift. We handle the AI, the accuracy, and the updates."

**Done when:**

- First utility meeting scheduled
- 50,000 total users
- Green Button integration live
- $5,000/mo revenue

---

## Stage 4 — Close the contract

**Month 8–12. This changes everything.**

One signed utility white-label deal funds the next 2 years. One deal also makes the next deal easier to close.

**What this looks like:**

- TECO white-label: Voltiq embedded in [tampaelectric.com](http://tampaelectric.com) customer portal
- Revenue model: flat annual license ($50K–250K) or per-active-user fee
- Voltiq brand stays visible — "Powered by Voltiq" — every user is a product touchpoint
- FPL, Duke, JEA are the follow-on pipeline — use TECO as the case study

**Parallel track — accelerator applications:**

- Y Combinator (next available batch)
- Techstars Energy
- Greentown Labs

With traction, a signed contract, and a clear enterprise path — being 20 years old is the most compelling thing in the application.

**Done when:**

- One utility contract signed
- $10,000+/mo revenue
- Accelerator application submitted

---

## The number that matters at each stage


| Stage               | Users    | MRR      | What it proves                 |
| ------------------- | -------- | -------- | ------------------------------ |
| 1 — Prove it        | 1,000    | $50      | The product works              |
| 2 — Grow it         | 10,000   | $2,000   | People want it                 |
| 3 — Get in the room | 50,000   | $5,000   | Utilities should pay attention |
| 4 — Close it        | 100,000+ | $10,000+ | We are the product they need   |


---

## What we don't build until Stage 3 or later

- Real-time monitoring (hardware territory — not our lane)
- Bill payment processing (legal/compliance nightmare)
- Generic sustainability dashboard (not specific enough to matter)
- Landlord multi-unit dashboard (future product, not this one yet)
- Anything that isn't directly on this path

If it doesn't make the breakdown more accurate, more shareable, or more attractive to a utility — it waits.