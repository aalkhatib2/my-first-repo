# Deploy Voltiq (step by step)

Do this **once** to get a public URL. I (the AI) cannot log into your accounts—you complete the clicks; the repo is already set up for Vercel.

## Before you start

- [ ] Code is pushed to **GitHub** (or GitLab / Bitbucket that Vercel supports).
- [ ] You have an **[Anthropic](https://console.anthropic.com/)** API key.
- [ ] Free **[Vercel](https://vercel.com)** account (sign in with GitHub).

---

## Step 1 — Push the repo

If you haven’t yet:

```bash
cd path/to/my-first-repo
git add .
git commit -m "Prepare Voltiq for deploy"
git remote add origin https://github.com/YOUR_USER/YOUR_REPO.git   # if needed
git push -u origin main
```

---

## Step 2 — New Vercel project

1. Go to [vercel.com/new](https://vercel.com/new).
2. **Import** your Git repository.
3. Open **“Configure Project”** (or “Root Directory” / “Edit”).

---

## Step 3 — Root directory = `voltiq-app`

This repo is a **monorepo**: the app lives in **`voltiq-app`**, not the repo root.

1. Set **Root Directory** to **`voltiq-app`** (Vercel will run build from there).
2. **Build Command:** `npm run build` (default if detected).
3. **Output Directory:** `dist` (default for Vite).
4. **Install Command:** `npm install` (default).

`vercel.json` in `voltiq-app` already sets build/output and SPA rewrites so `/app`, `/disclaimer`, etc. work. **`/api/*`** still hits serverless functions (Vercel routes those before the SPA rewrite).

---

## Step 4 — Environment variables

In the same Vercel project: **Settings → Environment Variables**.

| Name | Value | Required |
|------|--------|----------|
| `ANTHROPIC_API_KEY` | Your `sk-ant-...` key | **Yes** |
| `VITE_AMAZON_ASSOCIATE_TAG` | e.g. `yourid-20` | No |

Apply to **Production** (and **Preview** if you want previews to work too).

**Do not** set `VITE_ANTHROPIC_API_KEY` for production—the app uses the server proxy only.

---

## Step 5 — Deploy

Click **Deploy**. Wait for the build to finish.

---

## Step 6 — Smoke test

Open your production URL and check:

1. **Landing** loads (`/`).
2. **Wizard** opens (`/app`).
3. Run through steps and **Generate** — if this fails with a key error, `ANTHROPIC_API_KEY` is missing or wrong in Vercel.
4. **Disclaimer** (`/disclaimer`) and **Privacy** (`/privacy`) load (no 404).

Optional: open DevTools → Network, confirm `POST /api/anthropic-messages` returns **200** (not 500).

---

## Step 7 — Custom domain (optional)

Vercel → **Settings → Domains** → add `voltiq.app` (or your domain) and follow DNS instructions.

---

## If something breaks

| Symptom | Likely fix |
|---------|------------|
| 404 on `/app` or refresh on `/app` | Root directory must be **`voltiq-app`**; `vercel.json` should be present there. |
| 500 on generate / bill photo | Set **`ANTHROPIC_API_KEY`** in Vercel; redeploy after saving env. |
| Blank API | Wrong root directory → `api/` folder not deployed. |

Technical details: [`../voltiq-app/README.md`](../voltiq-app/README.md).

---

## After deploy (next product steps)

1. Wire **real email** from `/api/subscribe` (see [`ROADMAP.md`](ROADMAP.md)).
2. Swap **solar/HVAC** links when partners approve you ([`GROWTH.md`](GROWTH.md)).
