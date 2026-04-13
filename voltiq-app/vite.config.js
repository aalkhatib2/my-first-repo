import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// Same folder as this file — works even if `npm run dev` is started from the repo root.
const voltiqRoot = path.dirname(fileURLToPath(import.meta.url));

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, voltiqRoot, "");
  const anthropicKey = String(env.ANTHROPIC_API_KEY || "").trim();

  return {
    plugins: [
      react(),
      {
        name: "voltiq-api-proxy",
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            const url = req.url || "";

            if (url.startsWith("/api/subscribe") && req.method === "POST") {
              const chunks = [];
              for await (const chunk of req) chunks.push(chunk);
              let body = {};
              try {
                body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
              } catch {
                body = {};
              }
              const email = typeof body.email === "string" ? body.email.trim() : "";
              if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                // Demo: replace with your ESP (Resend, Mailchimp, etc.)
                console.info("[voltiq signup]", email);
              }
              res.statusCode = 200;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ ok: true }));
              return;
            }

            if (!url.startsWith("/api/anthropic-messages")) {
              next();
              return;
            }

            if (req.method === "OPTIONS") {
              res.statusCode = 204;
              res.end();
              return;
            }
            if (req.method !== "POST") {
              res.statusCode = 405;
              res.end("Method Not Allowed");
              return;
            }

            if (!anthropicKey) {
              res.statusCode = 500;
              res.setHeader("Content-Type", "application/json");
              res.end(
                JSON.stringify({
                  error: {
                    message:
                      "Missing ANTHROPIC_API_KEY. Create a file named .env.local in the voltiq-app folder (next to vite.config.js), add one line: ANTHROPIC_API_KEY=your-key-here — no VITE_ prefix, no quotes unless your shell needs them. Stop the dev server completely (Ctrl+C) and run npm run dev again.",
                  },
                }),
              );
              return;
            }

            const chunks = [];
            for await (const chunk of req) chunks.push(chunk);
            const buf = Buffer.concat(chunks);

            const r = await fetch("https://api.anthropic.com/v1/messages", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Content-Length": String(buf.length),
                "x-api-key": anthropicKey,
                "anthropic-version": "2023-06-01",
                "anthropic-dangerous-direct-browser-access": "true",
              },
              body: buf,
            });

            const ab = await r.arrayBuffer();
            const ct = r.headers.get("content-type") || "application/json";
            res.statusCode = r.status;
            res.setHeader("Content-Type", ct);
            res.end(Buffer.from(ab));
          });
        },
      },
    ],
  };
});
