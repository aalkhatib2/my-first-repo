# Voltiq — product & brand

## One-line promise

You answer a few minutes of questions. We show **where your electricity money likely goes** and **what to try next** — in **plain English**, not engineer-speak.

## Audience


| Priority  | Who                                                                              |
| --------- | -------------------------------------------------------------------------------- |
| Primary   | U.S. homeowners and renters annoyed by high electric bills                       |
| Secondary | Landlords, property managers, small businesses (not first-class in the form yet) |


## Design principles

1. **Someone’s parent should be able to use it** — short steps, clear labels, minimal jargon.
2. **Honest uncertainty** — bills have fixed fees, riders, and “phantom” load we can’t see without a meter; say so (see Disclaimer).
3. **Actionable** — tips tied to *this* home’s answers, not generic blog advice.

## [PRODUCT.md](http://PRODUCT.md)

> What Voltiq is, what it isn't, and every decision that shapes the product.

---

## The product in one sentence

Voltiq tells you exactly where your electric bill is going and what to do about it — in 3 minutes, for free, without any hardware.

---

## The problem we're solving

143 million US households pay an electric bill every month. Almost none of them know what's actually causing it.

They get a number. They pay it. They feel vaguely frustrated. Then rates go up and they feel even more frustrated and still don't know why.

The tools that exist are either:

- Too complicated (DOE calculator — manual wattage input for every appliance)
- Too expensive (Sense monitor — $299 + professional install)
- Too generic (utility websites — no personalization, no insight)
- Too slow (Sense takes 2–6 months to learn your devices)

Voltiq does it in 3 minutes, free, with accuracy that matches or beats hardware at the 95th percentile.

---

## Who we're building for

**Primary user:** The person who just opened a $200+ electric bill and Googled "why is my electric bill so high"

- Frustrated, not technical
- Wants answers in plain English, not kWh charts
- On mobile, probably in the evening
- Lives in a hot climate (Florida first, then nationwide)
- Renter or homeowner — both are valid users

**Secondary user:** The cost-conscious homeowner who wants to optimize their home

- Will use Voltiq Pro when we launch it
- Interested in solar, smart home, efficiency upgrades
- Drives our highest affiliate conversions

**Who we are NOT building for:**

- Utility engineers
- Property managers running 50 units (this is a future B2B product)
- People looking for real-time monitoring (that's hardware territory)

---

## Product principles

**1. Answers before effort** The user should get something valuable before they've done much work. By the end of Step 1 (just zip + utility), they should already see their rate and know we're serious.

**2. Specific over generic** "Your AC costs $88/month because it's 13 years old and running in August" is a Voltiq answer. "Consider adjusting your thermostat" is a bad calculator answer. Every tip must be specific to this person's profile.

**3. Accuracy through honesty** When the AI doesn't know something exactly, we ask the user instead of guessing. That's why we ask for their actual bill, AC age, and water heater type — not because it's easier to build, but because the alternative is lying to them.

**4. The reveal moment** The results screen is the entire product. Everything before it is setup. Everything after it is follow-through. The results screen should feel like something clicked — not like a spreadsheet. Animate it. Make the numbers feel real. Make the donut chart feel satisfying to look at.

**5. Never condescend** "Your AC is eating your bill" not "HVAC systems account for 49.4% of residential electricity consumption" Plain English always. Percentages and kWh are shown but never the headline.

---

## Accuracy system — the 5 layers

This is what separates Voltiq from every other free tool.


| Layer             | Input                | What it fixes                                                |
| ----------------- | -------------------- | ------------------------------------------------------------ |
| 1 — Bill anchor   | Actual last bill ($) | Forces AI total to match real bill → biggest accuracy jump   |
| 2 — AC efficiency | AC unit age          | Adjusts cooling cost by SEER rating (old units use 35% more) |
| 3 — Seasonal load | Current month        | FL bills swing $50–70 between July and January               |
| 4 — Water heater  | Gas vs electric      | Eliminates $30–40 overestimate for gas homes                 |
| 5 — Ownership     | Renter vs homeowner  | Scopes tips to what user can actually act on                 |


**Accuracy targets:**

- No bill entered: ~55–70%
- Bill entered: ~90%
- All 5 layers active: ~95%
- Bill photo OCR (v1.5): ~96–97%
- Hardware (Sense/Emporia): ~99%

We hit 96% free. Hardware gets you to 99%. We tell users this honestly.

---

## The wizard — design decisions

### Why 3 steps and not 1 or 5?

- 1 step: overwhelming. Users see a wall of dropdowns and leave.
- 5 steps: too long. Drop-off climbs sharply after step 3.
- 3 steps: feels fast, each step has a clear theme, progress bar creates momentum.

### Step structure

**Step 1 — Location + bill** Theme: "Where are you and what do you pay?" Key inputs: zip, utility (auto-fills rate), actual last bill, month Why: establishes the financial context before we ask about their home

**Step 2 — Home profile** Theme: "Tell us about where you live" Key inputs: home type, sq footage, AC age, water heater type, thermostat setting, ownership Why: AC and home size determine 50–60% of the breakdown — ask about it properly

**Step 3 — Appliances** Theme: "What's in your home?" Key inputs: appliance toggles, PC setup, laundry frequency, attic insulation Why: the remaining 40–50% of the bill — let them self-report what they have

### Questions we cut and why

- ~~Hot water usage (Low/Normal/High)~~ → redundant once we have occupant count + real bill
- ~~Number of floors~~ → auto-filled from home type (townhouse = 2, apartment = 1)
- ~~4-option laundry dropdown~~ → simplified to 3 (Rarely / Sometimes / Often)

### The question we always ask but nobody else does

"Is your water heater gas or electric?" This one question eliminates the most common $30–40 overestimate in the industry. Gas water heaters don't appear on the electric bill. Obvious in hindsight. Nobody asks it.

---

## Tips engine — how it works

The AI generates 3–5 tips per result. The tips engine follows these rules:

**Prioritization:**

1. Free money first (TECO Prime Time Plus — always tip #1 for TECO users)
2. Highest monthly savings next (AC upgrade, insulation for homeowners)
3. Smart products (thermostat, power strips, smart plugs)
4. Behavioral changes last (free but lower impact)

**Suppression rules:**

- If user has smart thermostat → don't suggest smart thermostat
- If renter → suppress solar, insulation, AC replacement tips
- If AC is new (0–5 yrs) → suppress AC replacement tip
- If AC was serviced recently → suppress dirty coil tip
- If gas water heater → suppress water heater timer tip

**Every tip must have:**

- A specific dollar savings range (not "saves money" — saves "$8–12/mo")
- 2 sentences max of explanation — specific to this home
- A "Fix it →" button linking to the relevant product or program

**The TECO Prime Time Plus rule:** This program pays customers up to $144/yr ($12/mo) just for enrolling. It is always shown for TECO users. No exceptions. Most people have never heard of it. This single tip makes Voltiq more valuable than every other free tool combined.

---

## Results screen — what it must do

1. **Hit the user with the total immediately** — don't bury the number
2. **Show the biggest cost** — "Your AC is $88/month (49%)" in plain sight
3. **Animate the donut** — the chart loading in feels satisfying, creates engagement
4. **Stagger the row entries** — each appliance row fades in sequentially
5. **Make savings feel real** — "$35–65/month in potential savings" not "consider optimizing"
6. **Shareable card** — one tap generates an image for TikTok/Twitter/IG Stories
7. **TECO CTA** — for TECO users, Prime Time Plus link is always visible, not buried in tips

---

## What the product must never do

- Never show a number confidently that we know is inaccurate
- Never suggest a tip the user has already taken
- Never recommend a product that doesn't actually relate to their highest costs
- Never make a renter feel bad for not being able to do homeowner things
- Never use utility-company jargon without explaining it
- Never auto-scroll or auto-advance — let users move at their own pace
- Never ask more questions than necessary to reach 95% accuracy

---

## Competitive position

We are not trying to be Sense. Sense requires hardware, an electrician, and 6 months of waiting.

We are not trying to be the DOE calculator. It's a spreadsheet dressed as a website.

Voltiq is the thing between "I have no idea" and "I need to buy a $299 device." The answer to: "I just want to know what's eating my bill and what to do about it." Free. Fast. Honest. Specific.

That's the whole product.

---



