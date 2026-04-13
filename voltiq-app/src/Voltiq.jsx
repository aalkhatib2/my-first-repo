import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import "./Voltiq.css";
import { useVoltiqMotion } from "./motion-voltiq.js";
import { extractBillFromImage, readImageFileAsBase64 } from "./billOcr.js";
import { anthropicMessages } from "./anthropicClient.js";
import { amazonSearchUrl, getSavingsShopRows, HVAC_UPGRADE_LINKS, SOLAR_INFO_LINKS } from "./affiliate.js";

const VoltiqResultsVisual = lazy(() => import("./VoltiqResultsVisual.jsx"));

const PC_SETUP_DEFAULT = "1 basic laptop, used a few hours/day";

const UTILITIES = [
  { name: "TECO (Tampa Electric)", rate: 0.20 },
  { name: "FPL (Florida Power & Light)", rate: 0.13 },
  { name: "Duke Energy Florida", rate: 0.14 },
  { name: "JEA (Jacksonville)", rate: 0.126 },
  { name: "OUC (Orlando Utilities)", rate: 0.122 },
  { name: "LCEC (Lee County Electric)", rate: 0.13 },
  { name: "Con Edison (New York)", rate: 0.24 },
  { name: "PG&E (California)", rate: 0.28 },
  { name: "ComEd (Illinois)", rate: 0.15 },
  { name: "Xcel Energy (CO/MN)", rate: 0.13 },
  { name: "Eversource (New England)", rate: 0.22 },
  { name: "APS (Arizona)", rate: 0.14 },
  { name: "Other (enter manually)", rate: null },
];

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const AC_AGE_OPTIONS = [
  { value: "0-5 years", label: "New (0–5 years)" },
  { value: "6-12 years", label: "Mid (6–12 years)" },
  { value: "13+ years", label: "Old (13+ years)" },
];

const WATER_HEATER_OPTIONS = [
  { value: "electric", label: "Electric" },
  { value: "gas", label: "Gas (not on electric bill)" },
  { value: "unknown", label: "I don't know" },
];

const LAUNDRY_CHOICES = ["Rarely", "Sometimes", "Often"];

/** Rotates while the model runs — product-specific, not generic filler */
const LOADING_HINTS = [
  "Pairing your zip and utility rate with what you told us…",
  "Balancing cooling, hot water, and always-on loads for your month…",
  "Cross-checking major appliances and your $/kWh rate…",
  "Turning your answers into dollars and kilowatt-hours…",
  "Sanity-checking the split so it matches the home you described…",
];

const HOME_TYPES = ["Apartment", "Townhouse", "Single-family home", "Condo", "Mobile home"];

const TENURE_OPTIONS = ["Homeowner", "Renter"];

function defaultMonthName() {
  return new Date().toLocaleString("en-US", { month: "long" });
}

const INITIAL_FORM = {
  zip: "", utility: "", customRate: "", isCustom: false,
  homeType: "", sqft: "1200-1600", floors: "2",
  occupants: "2", acTemp: "72",
  month: defaultMonthName(),
  acAge: "6-12 years",
  waterHeaterType: "electric",
  actualBill: "",
  ocrKwh: "",
  appliances: ["central_ac", "refrigerator", "washer", "dryer", "tv"],
  pcType: PC_SETUP_DEFAULT,
  laundryFreq: "Sometimes",
  housingTenure: "",
};

const APPLIANCES = [
  { id: "central_ac", label: "Central AC / heat pump" },
  { id: "refrigerator", label: "Refrigerator" },
  { id: "washer", label: "Washer" },
  { id: "dryer", label: "Dryer (electric)" },
  { id: "dishwasher", label: "Dishwasher" },
  { id: "oven", label: "Oven / electric range" },
  { id: "microwave", label: "Microwave" },
  { id: "tv", label: "TV(s)" },
  { id: "desktop_pc", label: "Desktop PC(s)" },
  { id: "gaming_console", label: "Gaming console" },
  { id: "fans", label: "Ceiling / floor fans" },
  { id: "ev_charger", label: "EV charger" },
  { id: "pool_pump", label: "Pool pump" },
  { id: "hot_tub", label: "Hot tub / spa" },
  { id: "window_ac", label: "Window AC unit(s)" },
];

/** Scan by category so step 3 is chunked (layout / cognitive load). */
const APPLIANCE_GROUPS = [
  { title: "Heating & cooling", ids: ["central_ac", "window_ac", "fans"] },
  { title: "Kitchen", ids: ["refrigerator", "dishwasher", "oven", "microwave"] },
  { title: "Laundry", ids: ["washer", "dryer"] },
  { title: "Living & devices", ids: ["tv", "desktop_pc", "gaming_console"] },
  { title: "EV, pool & spa", ids: ["ev_charger", "pool_pump", "hot_tub"] },
];

const appliancesById = Object.fromEntries(APPLIANCES.map(a => [a.id, a]));

function matchUtilityFromBill(raw, utilities) {
  if (!raw || typeof raw !== "string") return null;
  const r = raw.toLowerCase().replace(/\s+/g, " ");
  for (const u of utilities) {
    const name = u.name.toLowerCase();
    const parts = name.split(/[\s(/]+/).filter(p => p.length >= 4);
    for (const p of parts) {
      if (r.includes(p)) return u;
    }
    if (name.length >= 8 && r.includes(name.slice(0, 10))) return u;
  }
  return null;
}

/** Chart series — brand blue + amber first; no purple-forward swatches per brand guardrails */
const COLORS = [
  "#378ADD", "#EF9F27", "#D85A30", "#1D9E75", "#0EA5E9",
  "#D4537E", "#639922", "#888780", "#0F766E", "#BA7517",
  "#0891B2", "#993C1D", "#5DCAA5", "#E24B4A", "#F59E0B",
];

function parseBreakdownResponse(clean) {
  let parsed;
  try {
    parsed = JSON.parse(clean);
  } catch {
    throw new Error("We couldn't read the model response. Please try again.");
  }
  if (!parsed || !Array.isArray(parsed.items) || parsed.items.length === 0) {
    throw new Error("The response was missing a usable breakdown. Please try again.");
  }
  const monthlyTotal = typeof parsed.monthly_total === "number" ? parsed.monthly_total : Number(parsed.monthly_total);
  if (!Number.isFinite(monthlyTotal)) {
    throw new Error("The response was missing a usable breakdown. Please try again.");
  }
  parsed.monthly_total = monthlyTotal;
  if (!Array.isArray(parsed.tips)) {
    parsed.tips = [];
  }
  return parsed;
}

function homeTypeRadioKeyDown(e, index, selectType) {
  const len = HOME_TYPES.length;
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    selectType(HOME_TYPES[index]);
    return;
  }
  if (e.key === "ArrowRight" || e.key === "ArrowDown") {
    e.preventDefault();
    const next = (index + 1) % len;
    selectType(HOME_TYPES[next]);
    queueMicrotask(() => document.getElementById(`voltiq-home-opt-${next}`)?.focus());
    return;
  }
  if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
    e.preventDefault();
    const next = (index - 1 + len) % len;
    selectType(HOME_TYPES[next]);
    queueMicrotask(() => document.getElementById(`voltiq-home-opt-${next}`)?.focus());
  }
}

function tenureRadioKeyDown(e, index, selectTenure) {
  const len = TENURE_OPTIONS.length;
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    selectTenure(TENURE_OPTIONS[index]);
    return;
  }
  if (e.key === "ArrowRight" || e.key === "ArrowDown") {
    e.preventDefault();
    const next = (index + 1) % len;
    selectTenure(TENURE_OPTIONS[next]);
    queueMicrotask(() => document.getElementById(`voltiq-tenure-opt-${next}`)?.focus());
    return;
  }
  if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
    e.preventDefault();
    const next = (index - 1 + len) % len;
    selectTenure(TENURE_OPTIONS[next]);
    queueMicrotask(() => document.getElementById(`voltiq-tenure-opt-${next}`)?.focus());
  }
}

function isLikelyFlorida(zip, utilityName) {
  const p = String(zip || "").slice(0, 2);
  if (p === "32" || p === "33" || p === "34") return true;
  return /florida|FPL|TECO|OUC|JEA|LCEC|Duke Energy Florida/i.test(utilityName || "");
}

function shouldShowAcUpgradeCta(form) {
  return (
    form.appliances.includes("central_ac") &&
    (form.acAge === "13+ years" || form.acAge === "6-12 years")
  );
}

export default function Voltiq() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(() => ({ ...INITIAL_FORM }));
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [ocrBusy, setOcrBusy] = useState(false);
  const [ocrMsg, setOcrMsg] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupStatus, setSignupStatus] = useState("");
  const [shareHint, setShareHint] = useState("");
  const { reduced, stepTransition, softSpring, tapSpring, quickFade, hoverPrimary } = useVoltiqMotion();

  const [loadingHintIdx, setLoadingHintIdx] = useState(0);
  useEffect(() => {
    if (!loading) return;
    setLoadingHintIdx(0);
    const id = setInterval(() => {
      setLoadingHintIdx(i => (i + 1) % LOADING_HINTS.length);
    }, 2800);
    return () => clearInterval(id);
  }, [loading]);

  const onBillPhoto = useCallback(async e => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setOcrMsg("Choose an image (JPG, PNG, or WebP).");
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setOcrMsg("Photo is too large. Try under 6 MB.");
      return;
    }
    setOcrBusy(true);
    setOcrMsg("");
    try {
      const { mediaType, base64 } = await readImageFileAsBase64(file);
      const ex = await extractBillFromImage(base64, mediaType);
      setForm(f => {
        const next = { ...f };
        if (ex.zip) next.zip = ex.zip;
        if (ex.total_dollars != null && Number.isFinite(ex.total_dollars)) {
          next.actualBill = String(Math.round(ex.total_dollars * 100) / 100);
        }
        if (ex.kwh != null && Number.isFinite(ex.kwh)) {
          next.ocrKwh = String(Math.round(ex.kwh));
        }
        const matched = matchUtilityFromBill(ex.utility_raw, UTILITIES);
        if (matched) {
          next.utility = matched.name;
          next.isCustom = matched.rate == null;
          if (matched.rate != null) next.customRate = "";
        }
        if (ex.rate_per_kwh != null && Number.isFinite(ex.rate_per_kwh)) {
          if (!matched || matched.rate == null) {
            next.isCustom = true;
            next.utility = "Other (enter manually)";
            next.customRate = String(Math.round(ex.rate_per_kwh * 10000) / 10000);
          }
        }
        return next;
      });
      setOcrMsg(
        `Imported from bill (${ex.confidence} confidence). Confirm zip, utility, total, and rate before continuing.`,
      );
    } catch (err) {
      const m = err instanceof Error ? err.message : "Could not read that image.";
      setOcrMsg(
        /ANTHROPIC_API_KEY|Server missing|Missing ANTHROPIC/i.test(m)
          ? "Bill reading needs ANTHROPIC_API_KEY in voltiq-app/.env.local (same folder as vite.config.js). No VITE_ prefix. Stop the dev server (Ctrl+C), save the file, then run npm run dev again."
          : m,
      );
    } finally {
      setOcrBusy(false);
    }
  }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const toggleAppl = id => {
    if (form.appliances.includes(id)) {
      set("appliances", form.appliances.filter(a => a !== id));
    } else {
      const next = [...form.appliances, id];
      setForm(f => ({
        ...f,
        appliances: next,
        ...(id === "desktop_pc" && (!f.pcType || f.pcType === "none") ? { pcType: PC_SETUP_DEFAULT } : {}),
      }));
    }
  };

  const selUtil = UTILITIES.find(u => u.name === form.utility);
  const rate = form.isCustom ? parseFloat(form.customRate) || 0 : (selUtil?.rate || 0);

  const canNext1 = form.zip.length === 5 && form.utility && (form.isCustom ? parseFloat(form.customRate) > 0 : true);
  const canNext2 = !!form.homeType && !!form.housingTenure;
  const canGo = form.appliances.length > 0 && !loading;

  const shareResults = useCallback(async () => {
    if (!result) return;
    setShareHint("");
    const line1 = `Voltiq estimate: about $${result.monthly_total}/month, ${result.monthly_kwh} kWh.`;
    const line2 = `${form.utility}, zip ${form.zip}.`;
    const text = `${line1} ${line2}`;
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: "My electricity breakdown", text, url });
        setShareHint("Shared.");
        return;
      }
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url ? `${text}\n${url}` : text);
        setShareHint("Copied a short summary to your clipboard.");
        return;
      }
      setShareHint("Copy the page address from your browser to share.");
    } catch (err) {
      if (err && typeof err === "object" && "name" in err && err.name === "AbortError") return;
      setShareHint("Sharing didn’t work. You can still copy the page link yourself.");
    }
  }, [result, form.utility, form.zip]);

  const submitEmailSignup = useCallback(
    async e => {
      e.preventDefault();
      const email = signupEmail.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setSignupStatus("Please enter a valid email address.");
        return;
      }
      setSignupStatus("Sending…");
      try {
        const r = await fetch("/api/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const data = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(data.error?.message || `Request failed (${r.status})`);
        setSignupStatus("Thanks — you’re on the list.");
        setSignupEmail("");
      } catch {
        setSignupStatus("Something went wrong. Try again in a moment.");
      }
    },
    [signupEmail],
  );

  const resetWizard = useCallback(() => {
    setForm({ ...INITIAL_FORM, month: defaultMonthName() });
    setStep(1);
    setResult(null);
    setError("");
    setSignupEmail("");
    setSignupStatus("");
    setShareHint("");
  }, []);

  async function generate() {
    setLoading(true); setError("");
    try {
      const billAmount = parseFloat(String(form.actualBill).replace(/,/g, ""));
      const useActualBill = Number.isFinite(billAmount) && billAmount > 0;
      const billTotal = useActualBill ? Math.round(billAmount) : null;
      const whLabel = WATER_HEATER_OPTIONS.find(o => o.value === form.waterHeaterType)?.label ?? form.waterHeaterType;
      const floridaNote = isLikelyFlorida(form.zip, form.utility)
        ? `REGION NOTE (Florida-heavy cooling): In hot-humid climates, central cooling often represents roughly 45–55% of summer electricity spend for many homes. Use that sanity check when allocating AC share in warm months—not a rigid rule.`
        : "";

      const acUpgradeRule =
        form.appliances.includes("central_ac") &&
        (form.acAge === "13+ years" || form.acAge === "6-12 years")
          ? `AC UPGRADE PRIORITY: The home has central AC and the reported age bucket is "${form.acAge}" (10+ years is plausible for Mid, definite for Old). Tip #1 MUST be about replacing or professionally upgrading to a high-efficiency unit (SEER 18+ class). Explain in plain English: older units are often ~SEER 9–11 vs new 18+ saving ~30–50% on cooling energy; in Florida-like heat that is often the single biggest bill lever; typical savings might fall ~$40–90/mo for very old units but phrase as a range, not a guarantee. Do not recommend this as tip #1 if central AC is not in the appliance list.`
          : "";

      const prompt = `You are a friendly home energy guide for U.S. adults who are NOT engineers. Use short sentences, plain words, and zero utility jargon unless you define it.

Your job: produce the most accurate possible monthly electricity cost breakdown from the profile below.

HOUSEHOLD PROFILE:
- Living situation: ${form.housingTenure || "unknown"} (Homeowner may hear insulation/solar ideas; Renter should only get renter-safe ideas—no attic insulation, rooftop solar, or permanent structural work.)
- Location: ${form.zip}, served by ${form.utility}
- Rate: $${rate.toFixed(3)}/kWh
- Home: ${form.homeType}, ${form.sqft} sq ft, ${form.floors} floor(s)
- Occupants: ${form.occupants}
- Month being estimated: ${form.month}
- AC thermostat: ${form.acTemp}°F, runs continuously
- AC unit age: ${form.acAge}
- Water heater type: ${whLabel}
- Appliances present: ${form.appliances.join(", ")}
${form.appliances.includes("desktop_pc") ? `- PC setup: ${form.pcType}` : "- PC setup: none (no desktop PC selected)"}
- Laundry frequency: ${form.laundryFreq} (Rarely / Sometimes / Often)
${form.ocrKwh ? `- Bill photo OCR (verify): billed period ~${form.ocrKwh} kWh` : ""}

${floridaNote}

${useActualBill
  ? `CRITICAL CALIBRATION INSTRUCTION:
The user's actual last electric bill was $${billTotal}.
You MUST set monthly_total to exactly ${billTotal}.
Distribute kWh usage across appliances so that when multiplied by the rate ($${rate.toFixed(3)}/kWh),
the costs sum to $${billTotal}. This is not optional — the user provided their real bill
so every percentage and dollar amount must be anchored to this real number.
Infer hot water and other usage patterns from occupant count plus this bill total; do not invent a different total.`
  : `No actual bill provided. Estimate based on all profile data.
For ${form.month} in this region, adjust AC load accordingly:
- Summer months (Jun–Sep): AC runs 60–70% of day at high load
- Spring/Fall (Mar–May, Oct–Nov): AC runs 30–40% of day at moderate load
- Winter (Dec–Feb): AC runs 10–20% of day, mostly fan mode`
}

AC EFFICIENCY RULES — apply strictly:
- New AC (0–5 yrs): use SEER 16–18, efficiency multiplier 0.85
- Mid AC (6–12 yrs): use SEER 13–15, efficiency multiplier 1.0 (baseline)
- Old AC (13+ yrs): use SEER 9–11, efficiency multiplier 1.35 (35% more power)

WATER HEATER RULES:
- If gas: set water heater monthly_cost to 0 and monthly_kwh to 0 (gas does not appear on electric bill)
- If electric: estimate from occupant count and laundry frequency (no separate hot-water survey field)
- If unknown: estimate at 50% of normal electric usage (conservative)

${acUpgradeRule}

VOLTIQ TIP ENGINE (strict):
- Never suggest buying or installing something the household already has (see appliances list—e.g. do not tell them to buy a smart thermostat if your tip assumes they lack one and they already behave efficiently without it; focus on usage they can still change).
- If housing is "Renter": no attic insulation, blown-in insulation, rooftop/leased solar purchase, or permanent structural upgrades. Prefer habits, thermostat schedules (if allowed), LED bulbs, smart plugs, filters, laundry timing, and removable window treatments.
- If housing is "Homeowner": solar and insulation may appear when relevant (still never contradict the renter rule if tenure unknown—keep conservative).
- Exactly 3 tips, each a different theme or appliance when possible.
- Tips must reference this home's specifics.

Return ONLY this exact JSON structure, no markdown, no explanation, no extra text:
{
  "monthly_total": <integer matching actual bill if provided, otherwise best estimate>,
  "monthly_kwh": <integer>,
  "daily_avg": <float rounded to 2 decimals>,
  "items": [
    {
      "name": "<appliance name>",
      "monthly_cost": <integer>,
      "monthly_kwh": <integer>,
      "pct": <float rounded to 1 decimal>
    }
  ],
  "tips": [
    {
      "title": "<6 words max, specific to this home>",
      "body": "<2 sentences, specific and actionable for this household>",
      "saves": "<realistic range e.g. $8-12/mo>"
    }
  ]
}

STRICT RULES:
1. items must be sorted by monthly_cost descending
2. sum of all items[].monthly_cost must equal monthly_total exactly
3. sum of all items[].pct must equal 100.0
4. Only include appliances that are actually present in this household
5. If water heater is gas, do NOT include it in items at all
6. Exactly 3 tips, each targeting a different appliance or distinct action
7. Tips must be specific to this home's profile — no generic advice
8. monthly_kwh = monthly_total / ${rate.toFixed(3)} (use actual math)`;

      const data = await anthropicMessages({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1200,
        messages: [{ role: "user", content: prompt }],
      });
      const text = data.content?.find(b => b.type === "text")?.text || "";
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = parseBreakdownResponse(clean);
      setResult(parsed);
      setStep(4);
    } catch (e) {
      const msg = e instanceof Error && e.message && !e.message.startsWith("Unexpected")
        ? e.message
        : "Something went wrong generating your breakdown. Please try again.";
      setError(msg);
    }
    setLoading(false);
  }

  const formatDailyAvg = v => {
    const n = typeof v === "number" ? v : Number.parseFloat(String(v));
    return Number.isFinite(n) ? n.toFixed(2) : "—";
  };

  const resultsHeadContainer = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduced ? 0 : 0.085,
        delayChildren: reduced ? 0 : 0.05,
      },
    },
  };
  const resultsHeadItem = {
    hidden: { opacity: reduced ? 1 : 0, y: reduced ? 0 : 8 },
    show: {
      opacity: 1,
      y: 0,
      transition: quickFade,
    },
  };

  return (
    <main id="main-content" className="voltiq voltiq-shell">
      <header className="voltiq-header">
        <div className="voltiq-header__titles">
          <h1 className="voltiq-wordmark">Voltiq</h1>
          <p className="voltiq-tagline">Plain-language breakdown of where your power bill goes.</p>
        </div>
        {step < 4 && (
          <div className="voltiq-header__tools">
            <div className="voltiq-header__step">
              Step{" "}
              <motion.span
                key={step}
                className="voltiq-header__step-num"
                initial={reduced ? false : { opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={quickFade}
              >
                {step}
              </motion.span>
              {" "}
              of 3
            </div>
          </div>
        )}
      </header>

      {step < 4 && (
        <div className="voltiq-progress" aria-hidden="true">
          {[1, 2, 3].map(n => (
            <motion.div
              key={n}
              className={
                "voltiq-progress__seg" +
                (n < step ? " voltiq-progress__seg--done" : "") +
                (n === step ? " voltiq-progress__seg--current" : "")
              }
              initial={false}
              animate={
                reduced
                  ? {}
                  : {
                      scaleY: n === step ? 1.14 : n < step ? 1 : 0.86,
                    }
              }
              transition={softSpring}
              style={{ transformOrigin: "center center" }}
            />
          ))}
        </div>
      )}

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={step}
          className="voltiq-step-animate"
          initial={reduced ? false : { opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduced ? undefined : { opacity: 0, x: -14 }}
          transition={stepTransition}
        >
      {/* STEP 1 — Location */}
      {step === 1 && (
        <div>
          <h2 className="voltiq-step__title">Where do you live?</h2>
          <p className="voltiq-step__lede">We&apos;ll pull your utility&apos;s current rate automatically.</p>

          <label className="voltiq-label" htmlFor="voltiq-zip">Zip code</label>
          <input id="voltiq-zip" name="zip" autoComplete="postal-code" inputMode="numeric" value={form.zip} placeholder="e.g. 33637" maxLength={5}
            onChange={e => set("zip", e.target.value.replace(/\D/g, "").slice(0,5))}
            style={{ width:"100%", marginBottom:"var(--space-xl)" }} />

          <label className="voltiq-label" htmlFor="voltiq-utility">Utility company</label>
          <select id="voltiq-utility" name="utility" value={form.utility} style={{ width:"100%", marginBottom:"var(--space-lg)" }}
            onChange={e => { set("utility", e.target.value); set("isCustom", e.target.value.includes("Other")); }}>
            <option value="">Select your utility...</option>
            {UTILITIES.map(u => (
              <option key={u.name} value={u.name}>
                {u.name}{u.rate ? `  —  ~$${u.rate.toFixed(2)}/kWh` : ""}
              </option>
            ))}
          </select>

          <AnimatePresence>
            {form.isCustom ? (
              <motion.div
                key="custom-rate-fields"
                initial={reduced ? false : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -6 }}
                transition={quickFade}
              >
                <label className="voltiq-label" htmlFor="voltiq-custom-rate">Your rate ($/kWh) — check your bill</label>
                <input
                  id="voltiq-custom-rate"
                  type="number"
                  step="0.001"
                  placeholder="e.g. 0.18"
                  value={form.customRate}
                  onChange={e => set("customRate", e.target.value)}
                  style={{ width: "100%", marginBottom: "var(--space-lg)" }}
                />
              </motion.div>
            ) : null}
          </AnimatePresence>

          <AnimatePresence>
            {selUtil && !form.isCustom ? (
              <motion.div
                key="rate-callout"
                className="voltiq-callout"
                role="status"
                initial={reduced ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -4 }}
                transition={quickFade}
              >
                Current rate: ~${selUtil.rate.toFixed(2)}/kWh — {selUtil.name}
              </motion.div>
            ) : null}
          </AnimatePresence>

          <div className="voltiq-bill-ocr">
            <span className="voltiq-label" id="voltiq-bill-ocr-label">Bill photo (optional)</span>
            <p className="voltiq-hint" style={{ marginBottom: "var(--space-md)" }}>
              Upload a clear photo of your electric bill. AI reads totals, kWh, and rate hints to pre-fill fields—always
              double-check before continuing.
            </p>
            <input
              id="voltiq-bill-photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="voltiq-bill-ocr__input"
              onChange={onBillPhoto}
              disabled={ocrBusy}
              aria-labelledby="voltiq-bill-ocr-label"
            />
            <label htmlFor="voltiq-bill-photo" className="voltiq-bill-ocr__btn vtq-btn--secondary">
              {ocrBusy ? "Reading bill…" : "Upload bill photo"}
            </label>
            {ocrMsg && (
              <p className={ocrMsg.startsWith("Imported") ? "voltiq-bill-ocr__ok" : "voltiq-bill-ocr__err"} role="status">
                {ocrMsg}
              </p>
            )}
          </div>

          <label className="voltiq-label" htmlFor="actualBill">What was your last actual bill? (dollar amount)</label>
          <div className="voltiq-hint">
            Optional but the single biggest accuracy boost: we anchor the monthly total to this number, then the model
            redistributes cost by appliance. Without it, the breakdown is only an educated guess.
          </div>
          <input
            id="actualBill"
            name="actualBill"
            type="number"
            min="0"
            step="0.01"
            placeholder="e.g. 178"
            value={form.actualBill}
            onChange={e => set("actualBill", e.target.value)}
            style={{ width:"100%", marginBottom:"var(--space-xl)" }}
          />

          <div className="voltiq-actions">
            <motion.button
              type="button"
              disabled={!canNext1}
              onClick={() => setStep(2)}
              style={{ flex:1, width:"100%" }}
              whileHover={!canNext1 ? undefined : hoverPrimary}
              whileTap={reduced || !canNext1 ? undefined : { scale: 0.985 }}
              transition={tapSpring}
            >
              Next: your home →
            </motion.button>
          </div>
        </div>
      )}

      {/* STEP 2 — Home */}
      {step === 2 && (
        <div>
          <h2 className="voltiq-step__title">Tell us about your home</h2>
          <p className="voltiq-step__lede">Home size and layout drive most of your AC bill. The sections below group related questions so you can scan faster.</p>

          <section className="voltiq-section" aria-labelledby="voltiq-home-type-heading">
            <span id="voltiq-home-type-heading" className="voltiq-section__title">Home type</span>
            <div className="voltiq-chip-grid" role="radiogroup" aria-labelledby="voltiq-home-type-heading">
            {HOME_TYPES.map((t, i) => {
              const selected = form.homeType === t;
              const tabIndex = form.homeType === "" ? (i === 0 ? 0 : -1) : (selected ? 0 : -1);
              return (
                <motion.div
                  key={t}
                  id={`voltiq-home-opt-${i}`}
                  role="radio"
                  aria-checked={selected}
                  tabIndex={tabIndex}
                  className="voltiq-chip"
                  onClick={() => set("homeType", t)}
                  onKeyDown={e => homeTypeRadioKeyDown(e, i, v => set("homeType", v))}
                  whileTap={reduced ? undefined : { scale: 0.98 }}
                  transition={tapSpring}
                >
                  {t}
                </motion.div>
              );
            })}
            </div>
          </section>

          <section className="voltiq-section" aria-labelledby="voltiq-tenure-heading">
            <span id="voltiq-tenure-heading" className="voltiq-section__title">Do you own or rent?</span>
            <p className="voltiq-hint" style={{ marginBottom: "var(--space-md)" }}>
              Renters get tips that don&apos;t require changing the building itself (no attic insulation or rooftop solar).
            </p>
            <div className="voltiq-chip-grid" role="radiogroup" aria-labelledby="voltiq-tenure-heading">
              {TENURE_OPTIONS.map((t, i) => {
                const selected = form.housingTenure === t;
                const tabIndex = form.housingTenure === "" ? (i === 0 ? 0 : -1) : (selected ? 0 : -1);
                return (
                  <motion.div
                    key={t}
                    id={`voltiq-tenure-opt-${i}`}
                    role="radio"
                    aria-checked={selected}
                    tabIndex={tabIndex}
                    className="voltiq-chip"
                    onClick={() => set("housingTenure", t)}
                    onKeyDown={e => tenureRadioKeyDown(e, i, v => set("housingTenure", v))}
                    whileTap={reduced ? undefined : { scale: 0.98 }}
                    transition={tapSpring}
                  >
                    {t}
                  </motion.div>
                );
              })}
            </div>
          </section>

          <section className="voltiq-section" aria-labelledby="voltiq-size-heading">
            <span id="voltiq-size-heading" className="voltiq-section__title">Size &amp; household</span>
            <div className="voltiq-field-grid">
              <div>
                <label className="voltiq-label" htmlFor="voltiq-sqft">Square footage</label>
                <select id="voltiq-sqft" value={form.sqft} onChange={e => set("sqft", e.target.value)} style={{ width:"100%" }}>
                  {["Under 600","600-900","900-1200","1200-1600","1600-2000","2000-2500","2500-3500","3500+"].map(v => <option key={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="voltiq-label" htmlFor="voltiq-floors">Number of floors</label>
                <select id="voltiq-floors" value={form.floors} onChange={e => set("floors", e.target.value)} style={{ width:"100%" }}>
                  {["1","2","3+"].map(v => <option key={v}>{v}</option>)}
                </select>
              </div>
              <div style={{ gridColumn:"1 / -1" }}>
                <label className="voltiq-label" htmlFor="voltiq-occupants">Occupants</label>
                <select id="voltiq-occupants" value={form.occupants} onChange={e => set("occupants", e.target.value)} style={{ width:"100%", maxWidth:"100%" }}>
                  {["1","2","3","4","5","6+"].map(v => <option key={v}>{v}</option>)}
                </select>
              </div>
            </div>
          </section>

          <section className="voltiq-section" aria-labelledby="voltiq-cool-heading">
            <span id="voltiq-cool-heading" className="voltiq-section__title">Cooling</span>
            <div className="voltiq-field-grid">
              <div>
                <label className="voltiq-label" htmlFor="voltiq-ac-temp">AC thermostat setting</label>
                <select id="voltiq-ac-temp" value={form.acTemp} onChange={e => set("acTemp", e.target.value)} style={{ width:"100%" }}>
                  {["65","68","70","72","74","76","78","80"].map(v => <option key={v} value={v}>{v}°F</option>)}
                </select>
              </div>
              <div>
                <label className="voltiq-label" htmlFor="acAge">How old is your AC unit?</label>
                <select id="acAge" value={form.acAge} onChange={e => set("acAge", e.target.value)} style={{ width:"100%" }}>
                  {AC_AGE_OPTIONS.map(o => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <section className="voltiq-section" aria-labelledby="voltiq-season-heading">
            <span id="voltiq-season-heading" className="voltiq-section__title">Season &amp; hot water</span>
            <div className="voltiq-field-grid">
              <div>
                <label className="voltiq-label" htmlFor="month">Month / season</label>
                <select id="month" value={form.month} onChange={e => set("month", e.target.value)} style={{ width:"100%" }}>
                  {MONTHS.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="voltiq-label" htmlFor="waterHeater">Water heater type</label>
                <select id="waterHeater" value={form.waterHeaterType} onChange={e => set("waterHeaterType", e.target.value)} style={{ width:"100%" }}>
                  {WATER_HEATER_OPTIONS.map(o => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <div className="voltiq-actions">
            <button type="button" className="vtq-btn--secondary" onClick={() => setStep(1)} style={{ flex:1 }}>← Back</button>
            <motion.button
              type="button"
              disabled={!canNext2}
              onClick={() => setStep(3)}
              style={{ flex:2 }}
              whileHover={!canNext2 ? undefined : hoverPrimary}
              whileTap={reduced || !canNext2 ? undefined : { scale: 0.985 }}
              transition={tapSpring}
            >
              Next: appliances →
            </motion.button>
          </div>
        </div>
      )}

      {/* STEP 3 — Appliances */}
      {step === 3 && (
        <div>
          <h2 className="voltiq-step__title">What&apos;s in your home?</h2>
          <p className="voltiq-step__lede">Check every appliance you own — even ones you rarely use. They&apos;re grouped by room or use so the list is easier to scan.</p>

          <div className="voltiq-appliance-groups" role="group" aria-label="Appliances in your home">
            {APPLIANCE_GROUPS.map((group, gi) => {
              const headingId = `voltiq-appl-g-${gi}`;
              return (
                <section key={group.title} className="voltiq-section" aria-labelledby={headingId}>
                  <span id={headingId} className="voltiq-section__title">{group.title}</span>
                  <div className="voltiq-appliance-grid">
                    {group.ids.map(id => {
                      const a = appliancesById[id];
                      if (!a) return null;
                      const on = form.appliances.includes(a.id);
                      return (
                        <motion.div
                          key={a.id}
                          role="checkbox"
                          aria-checked={on}
                          aria-label={a.label}
                          tabIndex={0}
                          className="voltiq-appliance"
                          onClick={() => toggleAppl(a.id)}
                          onKeyDown={e => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              toggleAppl(a.id);
                            }
                          }}
                          whileTap={reduced ? undefined : { scale: 0.985 }}
                          transition={tapSpring}
                        >
                          <span className="voltiq-appliance__check" aria-hidden="true" />
                          <span className="voltiq-appliance-label">{a.label}</span>
                        </motion.div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>

          <AnimatePresence>
            {form.appliances.includes("desktop_pc") ? (
              <motion.section
                key="pc-setup"
                className="voltiq-section"
                aria-labelledby="voltiq-pc-heading"
                initial={reduced ? false : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -6 }}
                transition={quickFade}
              >
                <span id="voltiq-pc-heading" className="voltiq-section__title">PC setup</span>
                <label className="voltiq-label" htmlFor="voltiq-pc-type">Describe your PC setup</label>
                <select id="voltiq-pc-type" value={form.pcType} onChange={e => set("pcType", e.target.value)} style={{ width: "100%" }}>
                  <option value="1 basic laptop, used a few hours/day">1 basic laptop, used a few hours/day</option>
                  <option value="1 mid-range desktop, used several hours/day">1 mid-range desktop PC</option>
                  <option value="1 high-end gaming PC (RTX 3080+), on most of the day">1 high-end gaming PC (RTX 3080+), on most of the day</option>
                  <option value="2 mid-range gaming PCs, both on most of the day">2 mid-range gaming PCs, on most of the day</option>
                  <option value="2 high-end gaming PCs (RTX 3080+), both on most of the day">2 high-end gaming PCs, on most of the day</option>
                </select>
              </motion.section>
            ) : null}
          </AnimatePresence>

          <section className="voltiq-section" aria-labelledby="voltiq-laundry-heading">
            <span id="voltiq-laundry-heading" className="voltiq-section__title">Laundry</span>
            <label className="voltiq-label" htmlFor="voltiq-laundry-freq">Laundry frequency</label>
            <select id="voltiq-laundry-freq" value={form.laundryFreq} onChange={e => set("laundryFreq", e.target.value)} style={{ width:"100%" }}>
              {LAUNDRY_CHOICES.map(v => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </section>

          <AnimatePresence>
            {error ? (
              <motion.div
                key={error}
                className="voltiq-error"
                role="alert"
                aria-live="assertive"
                initial={reduced ? false : { opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduced ? undefined : { opacity: 0, x: -4 }}
                transition={quickFade}
              >
                {error}
              </motion.div>
            ) : null}
          </AnimatePresence>

          <div className="voltiq-actions">
            <button type="button" className="vtq-btn--secondary" onClick={() => setStep(2)} style={{ flex:1 }}>← Back</button>
            <motion.button
              type="button"
              disabled={!canGo}
              onClick={generate}
              style={{ flex:2 }}
              aria-busy={loading}
              whileHover={loading || !canGo ? undefined : hoverPrimary}
              whileTap={reduced || !canGo || loading ? undefined : { scale: 0.985 }}
              transition={tapSpring}
            >
              {loading ? "Analyzing your home…" : "Generate my breakdown"}
            </motion.button>
          </div>
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.p
                key={loadingHintIdx}
                className="voltiq-generate-hint"
                aria-live="polite"
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -6 }}
                transition={quickFade}
              >
                {LOADING_HINTS[loadingHintIdx]}
              </motion.p>
            ) : null}
          </AnimatePresence>
        </div>
      )}

      {/* STEP 4 — Results */}
      {step === 4 && result && (
        <div className="voltiq-results">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: "var(--space-xl)",
              flexWrap: "wrap",
              gap: "var(--space-md)",
            }}
          >
            <motion.div
              className="voltiq-results__intro"
              variants={resultsHeadContainer}
              initial="hidden"
              animate="show"
            >
              <motion.h2
                className="voltiq-step__title"
                style={{ marginBottom: "var(--space-xs)" }}
                variants={resultsHeadItem}
              >
                Your electricity breakdown
              </motion.h2>
              <motion.p className="voltiq-results-celebrate" variants={resultsHeadItem}>
                Here&apos;s how your answers add up—cross-check anytime against your real bill.
              </motion.p>
              <motion.div className="voltiq-results-meta" variants={resultsHeadItem}>
                {form.utility} · {form.zip} · {form.homeType} · {form.housingTenure} · {form.sqft} sq ft
              </motion.div>
            </motion.div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-sm)", alignItems: "center" }}>
              <button type="button" className="vtq-btn--secondary" onClick={shareResults}>
                Share results
              </button>
              <button type="button" className="vtq-btn--secondary" onClick={resetWizard} aria-label="Start over from step one">
                Start over
              </button>
            </div>
          </div>
          <AnimatePresence mode="wait">
            {shareHint ? (
              <motion.p
                key={shareHint}
                className="voltiq-hint voltiq-hint--pop"
                role="status"
                initial={reduced ? false : { opacity: 0, y: -4, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduced ? undefined : { opacity: 0, y: -6 }}
                transition={quickFade}
                style={{ marginTop: "calc(-1 * var(--space-lg))", marginBottom: "var(--space-lg)" }}
              >
                {shareHint}
              </motion.p>
            ) : null}
          </AnimatePresence>

          {/* Summary row */}
          <div className="voltiq-metric-row">
            <div className="voltiq-metric-card voltiq-metric-card--bill">
              <div className="voltiq-card-label">Est. monthly bill</div>
              <div className="voltiq-card-value">${result.monthly_total}</div>
              <div className="voltiq-card-sub">${formatDailyAvg(result.daily_avg)}/day</div>
            </div>
            <div className="voltiq-metric-card voltiq-metric-card--usage">
              <div className="voltiq-card-label">Monthly usage</div>
              <div className="voltiq-card-value">{result.monthly_kwh}</div>
              <div className="voltiq-card-sub">kWh · ${rate.toFixed(2)}/kWh</div>
            </div>
            <div className="voltiq-metric-card voltiq-metric-card--peak">
              <div className="voltiq-card-label">Biggest cost</div>
              <div className="voltiq-card-highlight">{result.items[0]?.name}</div>
              <div className="voltiq-card-sub">${result.items[0]?.monthly_cost}/mo · {result.items[0]?.pct}%</div>
            </div>
          </div>

          <section className="voltiq-interpret" aria-labelledby="interpret-heading">
            <h2 id="interpret-heading" className="voltiq-interpret__title">
              Interpreting your results
            </h2>
            <p className="voltiq-interpret__lede">
              After calculating, each category uses a color band for <strong>estimated monthly cost</strong>—a quick
              scan, not a utility-official rating.
            </p>
            <ul className="voltiq-interpret__legend">
              <li className="voltiq-interpret__pill voltiq-interpret__pill--low">
                <span className="voltiq-interpret__pill-label">Green — Low</span>
                <span className="voltiq-interpret__pill-desc">Under $20/mo · efficient for most homes</span>
              </li>
              <li className="voltiq-interpret__pill voltiq-interpret__pill--medium">
                <span className="voltiq-interpret__pill-label">Amber — Medium</span>
                <span className="voltiq-interpret__pill-desc">$20–50/mo · typical appliance load</span>
              </li>
              <li className="voltiq-interpret__pill voltiq-interpret__pill--high">
                <span className="voltiq-interpret__pill-label">Red — High</span>
                <span className="voltiq-interpret__pill-desc">Over $50/mo · worth efficiency upgrades</span>
              </li>
            </ul>
            <Link to="/disclaimer" className="voltiq-interpret__link">
              Full limitations &amp; methodology →
            </Link>
          </section>

          <Suspense
            fallback={(
              <div className="voltiq-chart-fallback" role="status" aria-live="polite">
                Drawing your chart…
              </div>
            )}
          >
            <VoltiqResultsVisual
              items={result.items}
              monthlyTotal={result.monthly_total}
              colors={COLORS}
            />
          </Suspense>

          {shouldShowAcUpgradeCta(form) && (
            <section className="voltiq-section voltiq-results-cta" aria-labelledby="ac-upgrade-heading">
              <span id="ac-upgrade-heading" className="voltiq-section__title">
                Older central AC? This is often the biggest fix
              </span>
              <p className="voltiq-hint" style={{ marginBottom: "var(--space-md)" }}>
                Very old units often run at roughly SEER 9–11; new high-efficiency systems are often in the SEER 18+ range,
                which can mean on the order of 30–50% less electricity used for the same cooling. In hot, humid places,
                cooling can be close to half the bill, so savings might land around <strong>$40–90/month</strong> for some
                homes—your mileage varies. Get quotes from licensed HVAC pros before buying.
              </p>
              <div className="voltiq-tip-affiliate" aria-label="HVAC research links">
                {HVAC_UPGRADE_LINKS.map(row => (
                  <a
                    key={row.label}
                    href={amazonSearchUrl(row.keywords)}
                    target="_blank"
                    rel="sponsored noopener noreferrer"
                    className="voltiq-tip-affiliate__link"
                  >
                    {row.label} →
                  </a>
                ))}
              </div>
            </section>
          )}

          {form.housingTenure === "Homeowner" && (
            <section className="voltiq-section voltiq-results-cta" aria-labelledby="solar-heading">
              <span id="solar-heading" className="voltiq-section__title">
                Curious about solar?
              </span>
              <p className="voltiq-hint" style={{ marginBottom: "var(--space-md)" }}>
                Florida is among the sunniest states for home solar. There is a <strong>30% federal tax credit</strong>{" "}
                through 2032 for qualifying systems, Florida exempts solar equipment from property tax in many cases, and
                many utilities offer credit for power you send back (rules vary—check your provider). Typical payback is often
                quoted around <strong>6–8 years</strong>, then years of lower bills—not a promise for your roof. Installer
                links below are for learning; paid lead programs require a separate signup on your side.
              </p>
              <div className="voltiq-tip-affiliate" aria-label="Solar information links">
                {SOLAR_INFO_LINKS.map(row => (
                  <a
                    key={row.label}
                    href={row.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="voltiq-tip-affiliate__link"
                  >
                    {row.label} →
                  </a>
                ))}
              </div>
            </section>
          )}

          <section className="voltiq-savings" aria-labelledby="savings-heading">
            <h2 id="savings-heading" className="voltiq-savings__headline">
              Energy savings ideas
            </h2>
            <p className="voltiq-savings__sub">
              Plain-language steps for your home. Product links open Amazon search results (Associates)—see disclaimer.
              {form.housingTenure === "Renter" ? " Renters see renter-safe ideas only." : ""}
            </p>
            <div className="voltiq-tips-row voltiq-tips-row--large">
              {result.tips?.map((tip, i) => (
                <div
                  key={i}
                  className="voltiq-tip-card voltiq-tip-card--large"
                  style={{ ["--voltiq-tip-accent"]: COLORS[i % COLORS.length] }}
                >
                  <div className="voltiq-tip-title">{tip.title}</div>
                  <div className="voltiq-tip-body">{tip.body}</div>
                  <div className="voltiq-tip-save">Save {tip.saves}</div>
                  <div className="voltiq-tip-affiliate" aria-label="Related products on Amazon">
                    {getSavingsShopRows(i, form.housingTenure).map(row => (
                      <a
                        key={row.label}
                        href={amazonSearchUrl(row.keywords)}
                        target="_blank"
                        rel="sponsored noopener noreferrer"
                        className="voltiq-tip-affiliate__link"
                      >
                        {row.label} →
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="voltiq-section voltiq-email-signup" aria-labelledby="email-signup-heading">
            <span id="email-signup-heading" className="voltiq-section__title">
              Get this breakdown by email
            </span>
            <p className="voltiq-hint" style={{ marginBottom: "var(--space-md)" }}>
              Enter your email and we&apos;ll send your monthly summary and updates. No spam—unsubscribe anytime.
            </p>
            <form
              onSubmit={submitEmailSignup}
              style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-sm)", alignItems: "center" }}
            >
              <label htmlFor="voltiq-signup-email" className="voltiq-sr-only">
                Email address
              </label>
              <input
                id="voltiq-signup-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={signupEmail}
                onChange={e => setSignupEmail(e.target.value)}
                style={{
                  flex: "1 1 12rem",
                  minWidth: "12rem",
                  padding: "var(--space-sm) var(--space-md)",
                  borderRadius: "var(--border-radius-md)",
                  border: "1px solid var(--color-border-tertiary)",
                  background: "var(--color-background-primary)",
                }}
              />
              <button type="submit" className="vtq-btn--secondary">
                Email me
              </button>
            </form>
            <AnimatePresence mode="wait">
              {signupStatus ? (
                <motion.p
                  key={signupStatus}
                  className={
                    "voltiq-hint" +
                    (signupStatus.startsWith("Thanks") ? " voltiq-hint--success" : "") +
                    (signupStatus === "Sending…" ? " voltiq-hint--pending" : "")
                  }
                  role="status"
                  initial={reduced ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0, y: -4 }}
                  transition={quickFade}
                  style={{ marginTop: "var(--space-sm)" }}
                >
                  {signupStatus}
                </motion.p>
              ) : null}
            </AnimatePresence>
          </section>
        </div>
      )}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}
