# Voltiq

AI-powered electricity cost advisor: a 3-step wizard (location → home → appliances) and a results view with charts, powered by the [Anthropic Messages API](https://docs.anthropic.com/en/api/messages).

## Prerequisites

- [Node.js](https://nodejs.org/) LTS (includes `npm`)

## Local setup

```bash
cd voltiq-app
npm install
```

1. Copy `.env.example` to `.env.local`.
2. Set `VITE_ANTHROPIC_API_KEY` to your API key from the [Anthropic Console](https://console.anthropic.com/).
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

This app calls Anthropic **from the browser** using `anthropic-dangerous-direct-browser-access` (required for CORS). Any `VITE_*` variable is exposed in the client bundle. Do **not** commit `.env.local`, and do **not** treat a deployed copy as safe for a secret key you care about. For a public site, move the API call to a small server or serverless function and keep the key server-side.

## Optional: deploy to Vercel

1. Push this folder to a GitHub repository **without** `.env.local`.
2. In [Vercel](https://vercel.com), import the repo. Vite defaults: build command `npm run build`, output directory `dist`.
3. Add an environment variable `VITE_ANTHROPIC_API_KEY` in the Vercel project settings (same browser-exposure caveat as above).

## Model

The app requests `claude-sonnet-4-20250514`. If you get a model error, check the current model id in the [Claude models documentation](https://docs.anthropic.com/en/docs/about-claude/models) and update `src/Voltiq.jsx` if needed.
