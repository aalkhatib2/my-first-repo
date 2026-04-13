/**
 * Vercel: POST /api/anthropic-messages — body = Anthropic Messages API JSON.
 * Env: ANTHROPIC_API_KEY (never expose VITE_* for this).
 */

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }
  if (req.method !== "POST") {
    res.status(405).setHeader("Allow", "POST").end("Method Not Allowed");
    return;
  }

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    res.status(500).json({ error: { message: "Server missing ANTHROPIC_API_KEY" } });
    return;
  }

  /** Vercel often pre-parses JSON into req.body; local middleware streams raw bytes. Support both. */
  const chunks = [];
  await new Promise((resolve, reject) => {
    req.on("data", c => chunks.push(c));
    req.on("end", resolve);
    req.on("error", reject);
  });
  let buf = Buffer.concat(chunks);
  if (buf.length === 0 && req.body != null) {
    if (Buffer.isBuffer(req.body)) buf = req.body;
    else if (typeof req.body === "string") buf = Buffer.from(req.body, "utf8");
    else if (typeof req.body === "object") buf = Buffer.from(JSON.stringify(req.body), "utf8");
  }

  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Content-Length": String(buf.length),
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: buf,
  });

  const text = await r.text();
  const ct = r.headers.get("content-type") || "application/json";
  res.status(r.status).setHeader("Content-Type", ct).send(text);
}

