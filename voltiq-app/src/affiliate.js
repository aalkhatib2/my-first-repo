/**
 * Amazon Associates — set VITE_AMAZON_ASSOCIATE_TAG in .env.local (e.g. yourid-20).
 * Solar links are informational until you join Sunrun/Tesla (or other) lead programs.
 */

const TAG = (import.meta.env.VITE_AMAZON_ASSOCIATE_TAG || "voltiq-20").trim() || "voltiq-20";

export function amazonSearchUrl(keywords) {
  const k = encodeURIComponent(keywords.trim());
  const t = encodeURIComponent(TAG);
  return `https://www.amazon.com/s?k=${k}&tag=${t}`;
}

/** Two contextual “shop” links per savings tip card (rotate by tip index). Renters skip permanent retrofits. */
export const SAVINGS_SHOP_ROWS = [
  [
    { label: "Smart thermostats", keywords: "smart thermostat wifi" },
    { label: "LED bulb kits", keywords: "LED light bulb 60 watt equivalent" },
  ],
  [
    { label: "Smart plugs", keywords: "smart plug energy monitor" },
    { label: "Advanced power strips", keywords: "smart power strip" },
  ],
  [
    { label: "Insulation & weatherstrip", keywords: "door weather stripping kit" },
    { label: "Efficient window film", keywords: "heat control window film" },
  ],
];

/**
 * @param {number} tipIndex
 * @param {"Homeowner" | "Renter" | ""} tenure
 */
export function getSavingsShopRows(tipIndex, tenure) {
  const base = SAVINGS_SHOP_ROWS[tipIndex % SAVINGS_SHOP_ROWS.length] || [];
  if (tenure !== "Renter") return base;
  return base.map(row => {
    if (/insulation|weatherstrip/i.test(row.label)) {
      return { label: "Draft stoppers", keywords: "door draft stopper under door" };
    }
    if (/window film/i.test(row.label)) {
      return { label: "Removable window film", keywords: "static cling window privacy film removable" };
    }
    return row;
  });
}

/** When AC is aging + central AC — HVAC shopping / quote research (Associates search). */
export const HVAC_UPGRADE_LINKS = [
  { label: "Central AC units (research)", keywords: "Carrier central air conditioner 16 SEER" },
  { label: "Trane / American Standard", keywords: "Trane air conditioner" },
  { label: "HVAC install & service (local)", keywords: "HVAC installation service near me" },
];

/** Not affiliate until you enroll in a program — swap hrefs after approval. */
export const SOLAR_INFO_LINKS = [
  { label: "Sunrun — see if solar fits", href: "https://www.sunrun.com/solar-programs-services" },
  { label: "Tesla Solar", href: "https://www.tesla.com/energy/design" },
  { label: "DSIRE incentives (by state)", href: "https://www.dsireusa.org/" },
];
