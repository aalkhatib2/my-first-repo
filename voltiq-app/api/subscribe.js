/**
 * Vercel: POST /api/subscribe — JSON body { "email": "..." }.
 * Demo: logs only; wire to Resend, Mailchimp, etc.
 */

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).setHeader("Allow", "POST").end("Method Not Allowed");
    return;
  }

  const email = typeof req.body?.email === "string" ? req.body.email.trim() : "";
  if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.info("[voltiq signup]", email);
  }

  res.status(200).json({ ok: true });
}
