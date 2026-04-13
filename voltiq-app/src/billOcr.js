/**
 * Vision extraction from a utility bill photo via Anthropic (proxied — no browser key).
 */

import { anthropicMessages } from "./anthropicClient.js";

const VISION_MODEL = "claude-sonnet-4-20250514";

const EXTRACTION_PROMPT = `You are reading a U.S. residential electricity utility bill from a photo or scan.

Extract what you can see clearly. Return ONLY valid JSON, no markdown:
{
  "total_dollars": <number or null — total electric charges for this bill period, not budget billing balance if labeled differently>,
  "kwh": <number or null — total kWh for the billing period>,
  "rate_per_kwh": <number or null — effective $/kWh if printed; else null>,
  "zip": <string of 5 digits or null>,
  "utility_raw": <string or null — utility name as printed>,
  "confidence": "high" | "medium" | "low"
}

Rules:
- If a field is unreadable or ambiguous, use null.
- total_dollars should match "amount due" for electric service when possible.
- Ignore gas/water sections unless the bill is combined and you cannot separate—then null ambiguous totals.
- zip must be exactly 5 digits if present.`;

/**
 * @param {string} base64Data - raw base64 without data URL prefix
 * @param {string} mediaType - e.g. image/jpeg, image/png, image/webp
 */
export async function extractBillFromImage(base64Data, mediaType) {
  const data = await anthropicMessages({
    model: VISION_MODEL,
    max_tokens: 800,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: mediaType,
              data: base64Data,
            },
          },
          { type: "text", text: EXTRACTION_PROMPT },
        ],
      },
    ],
  });

  const text = data.content?.find(b => b.type === "text")?.text || "";
  const clean = text.replace(/```json|```/g, "").trim();
  let parsed;
  try {
    parsed = JSON.parse(clean);
  } catch {
    throw new Error("Could not read numbers from that image. Try a clearer photo or enter amounts manually.");
  }

  return {
    total_dollars: typeof parsed.total_dollars === "number" ? parsed.total_dollars : null,
    kwh: typeof parsed.kwh === "number" ? parsed.kwh : null,
    rate_per_kwh: typeof parsed.rate_per_kwh === "number" ? parsed.rate_per_kwh : null,
    zip: typeof parsed.zip === "string" && /^\d{5}$/.test(parsed.zip) ? parsed.zip : null,
    utility_raw: typeof parsed.utility_raw === "string" ? parsed.utility_raw : null,
    confidence:
      parsed.confidence === "high" || parsed.confidence === "medium" || parsed.confidence === "low"
        ? parsed.confidence
        : "low",
  };
}

export function readImageFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const r = reader.result;
      if (typeof r !== "string") {
        reject(new Error("Could not read file."));
        return;
      }
      const m = r.match(/^data:([^;]+);base64,(.+)$/);
      if (!m) {
        reject(new Error("Unexpected file data."));
        return;
      }
      resolve({ mediaType: m[1], base64: m[2] });
    };
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(file);
  });
}
