# Voltiq (app package)

AI-powered electricity cost advisor: a 3-step wizard (location → home → appliances) and a results view with charts, powered by the [Anthropic Messages API](https://docs.anthropic.com/en/api/messages).

**Monorepo:** from the parent folder, see `[../README.md](../README.md)` and `[../founder/](../founder/)` for repo overview, roadmap, and growth notes.

## Prerequisites

- [Node.js](https://nodejs.org/) LTS (includes `npm`)

## Local setup

```bash
cd voltiq-app
npm install
```

1. In the `**voltiq-app**` folder (same level as `vite.config.js`), copy `.env.example` to `.env.local`.
2. Set `ANTHROPIC_API_KEY=sk-ant-...` on one line (server-side only—never `VITE_`). The dev server reads this file from the app folder even if your terminal’s current directory is elsewhere.
3. Start the dev server:

```bash
npm run dev
```

Open the URL shown (usually `http://localhost:5173`). If you change `.env.local`, stop the server and run `npm run dev` again.

## Production build

```bash
npm run build
npm run preview
```

Output is in `dist/`.

## Security note

Anthropic requests go through `**/api/anthropic-messages**` (Vite middleware in dev, `api/anthropic-messages.js` on Vercel). The API key lives in `**ANTHROPIC_API_KEY**` on the server only. Do **not** commit `.env.local`.

## Optional: deploy to Vercel

Full checklist (root directory, env, smoke test): [`../founder/DEPLOY.md`](../founder/DEPLOY.md).

1. Push the **repo** to GitHub **without** committing `.env.local`.
2. In [Vercel](https://vercel.com), import the repo and set **Root Directory** to **`voltiq-app`** (this folder).
3. Add **`ANTHROPIC_API_KEY`** under Environment Variables. Optional: **`VITE_AMAZON_ASSOCIATE_TAG`** for Amazon links.
4. `vercel.json` in this folder sets the SPA rewrite so `/app` and other routes work after refresh.

## Model

The app requests `claude-sonnet-4-20250514`. If you get a model error, check the current model id in the [Claude models documentation](https://docs.anthropic.com/en/docs/about-claude/models) and update `src/Voltiq.jsx` if needed.

## What’s next (backlog)

**Product order of operations** lives in `[../founder/ROADMAP.md](../founder/ROADMAP.md)`. The bullets below are **engineering-oriented** notes that complement that file.

**Ship / product**

- **Email signup:** `/api/subscribe` only logs in dev and on Vercel—connect a provider (e.g. Resend, Mailchimp, Loops) and send a real “your breakdown” message (HTML summary or link to saved results).
- **Solar / HVAC money:** Swap `SOLAR_INFO_LINKS` and Amazon search rows for **approved** partner URLs after you enroll in lead or affiliate programs.
- **Trust & compliance:** If you mail people at scale, add explicit consent copy and an unsubscribe path (CAN-SPAM / GDPR-style expectations).

**Engineering**

- **Smoke or E2E test:** Full path location → home (incl. tenure) → appliances → results (Playwright or similar).
- **Production hardening:** Rate limits or basic abuse checks on `/api/anthropic-messages` and `/api/subscribe` (cost + spam).
- **Optional:** Analytics on funnel steps, error logging (Sentry), and a short “health” check that the API route returns a structured error when `ANTHROPIC_API_KEY` is missing.

**Already in place**

- Wizard with homeowner/renter gating (prompt + renter-safe Amazon rows), bill photo OCR via proxied API, results chart, share (native share or clipboard), AC-upgrade and solar (homeowner) CTAs, server-side Anthropic key.

