# Voltiq

**Plain-language electricity bill breakdown** for U.S. homes: a short wizard, optional bill photo, then an estimated split by appliance plus savings ideas.


| What                   | Where                                                                                |
| ---------------------- | ------------------------------------------------------------------------------------ |
| **Run the app**        | `[voltiq-app/](voltiq-app/)` — all UI and API proxy code                             |
| **Deploy (Vercel)**    | `[founder/DEPLOY.md](founder/DEPLOY.md)`                                             |
| **Setup (local)**      | `[voltiq-app/README.md](voltiq-app/README.md)`                                       |
| **Strategy / pitch**   | `[founder/PRODUCT.md](founder/PRODUCT.md)`, `[founder/GROWTH.md](founder/GROWTH.md)` |
| **What to build next** | `[founder/ROADMAP.md](founder/ROADMAP.md)`                                           |
| **Founder hub**        | `[founder/README.md](founder/README.md)` — day-to-day map                            |


## Quick start

From the **repo root** (requires Node.js LTS):

```bash
npm install --prefix voltiq-app
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

**API key:** create `voltiq-app/.env.local` with `ANTHROPIC_API_KEY=...` (see `voltiq-app/.env.example`). Restart the dev server after changing env files.

Other root scripts: `npm run build`, `npm run lint`, `npm run preview` — each forwards into `voltiq-app`.

## Repo layout

```
my-first-repo/
├── README.md              ← you are here
├── founder/               ← PRODUCT, GROWTH, ROADMAP; start at founder/README.md
├── voltiq-app/            ← Vite + React app (the product)
│   ├── src/               components & wizard
│   └── api/               Vercel serverless (Anthropic proxy, subscribe)
├── package.json           convenience scripts → voltiq-app
└── voltiq_brand_decisions.md  → points to founder/ (legacy filename)
```

## Roadmap

**Priorities and checkboxes:** edit `[founder/ROADMAP.md](founder/ROADMAP.md)`. That file is the working backlog; keep it current as you ship.

**High-level arc (not a task list):** MVP wizard and results → bill calibration and monetization hooks (email, affiliates) → retention and scale (tracker, Pro, broader coverage) → partnerships and deeper data (utilities, meters).

## Customize this project

1. **Copy & env:** `voltiq-app/.env.example` → `.env.local`; set `ANTHROPIC_API_KEY` and optional `VITE_AMAZON_ASSOCIATE_TAG`.
2. **Strategy / pitch:** `[founder/PRODUCT.md](founder/PRODUCT.md)` (promise, audience, tone) and `[founder/GROWTH.md](founder/GROWTH.md)` (channels, list, partners). Keep product copy aligned with `voltiq-app/src/Landing.jsx`.
3. **Links in code:** `voltiq-app/src/affiliate.js` — Amazon tag, solar/HVAC URLs after you join programs.
4. **What to build next:** `[founder/ROADMAP.md](founder/ROADMAP.md)`.
5. **Day-to-day map:** `[founder/README.md](founder/README.md)`.

---

*Voltiq is not affiliated with any utility; estimates are educational. See in-app Disclaimer.*