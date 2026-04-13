/**
 * All Anthropic calls go through /api/anthropic/* so the API key stays on the server
 * (Vite dev proxy or Vercel /api route). Never put the key in the browser.
 */

export async function anthropicMessages(payload) {
  const res = await fetch("/api/anthropic-messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  let data;
  try {
    data = await res.json();
  } catch {
    data = {};
  }
  if (!res.ok) {
    const msg = data.error?.message || data.message || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data;
}
