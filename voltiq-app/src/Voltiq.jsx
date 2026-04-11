import { useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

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

const APPLIANCES = [
  { id: "central_ac", label: "Central AC / heat pump" },
  { id: "refrigerator", label: "Refrigerator" },
  { id: "water_heater", label: "Electric water heater" },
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

const COLORS = [
  "#378ADD","#EF9F27","#D85A30","#1D9E75","#7F77DD",
  "#D4537E","#639922","#888780","#0F6E56","#BA7517",
  "#534AB7","#993C1D","#5DCAA5","#E24B4A","#FAC775",
];

const s = {
  wrap: { fontFamily:"var(--font-sans)", padding:"1rem 0", maxWidth:700, margin:"0 auto" },
  label: { display:"block", fontSize:13, color:"var(--color-text-secondary)", marginBottom:6 },
  row2: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:"1.25rem" },
  card: { background:"var(--color-background-secondary)", borderRadius:"var(--border-radius-md)", padding:".75rem 1rem" },
  cardLabel: { fontSize:11, color:"var(--color-text-secondary)", marginBottom:3 },
  cardVal: { fontSize:22, fontWeight:500, color:"var(--color-text-primary)" },
  cardSub: { fontSize:11, color:"var(--color-text-secondary)", marginTop:1 },
};

export default function Voltiq() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    zip: "", utility: "", customRate: "", isCustom: false,
    homeType: "", sqft: "1200-1600", floors: "2",
    occupants: "2", acTemp: "72",
    appliances: ["central_ac","refrigerator","water_heater","washer","dryer","tv"],
    pcType: "none", laundryFreq: "2-3x per week", hotWater: "normal",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const toggleAppl = id => set("appliances", form.appliances.includes(id)
    ? form.appliances.filter(a => a !== id)
    : [...form.appliances, id]);

  const selUtil = UTILITIES.find(u => u.name === form.utility);
  const rate = form.isCustom ? parseFloat(form.customRate) || 0 : (selUtil?.rate || 0);

  const canNext1 = form.zip.length === 5 && form.utility && (form.isCustom ? parseFloat(form.customRate) > 0 : true);
  const canNext2 = !!form.homeType;
  const canGo = form.appliances.length > 0 && !loading;

  async function generate() {
    const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY?.trim();
    if (!apiKey) {
      setError("Add VITE_ANTHROPIC_API_KEY to .env.local (see .env.example), then restart the dev server.");
      return;
    }

    setLoading(true); setError("");
    try {
      const prompt = `You are a utility billing expert. Generate a precise monthly electricity cost breakdown as JSON only.

Household profile:
- Zip: ${form.zip}
- Utility: ${form.utility} at $${rate.toFixed(3)}/kWh
- Home: ${form.homeType}, ${form.sqft} sq ft, ${form.floors} floor(s), ${form.occupants} occupant(s)
- AC set to ${form.acTemp}°F, runs continuously
- Appliances present: ${form.appliances.join(", ")}
- Desktop PC detail: ${form.pcType}
- Laundry frequency: ${form.laundryFreq}
- Hot water usage: ${form.hotWater}

Return ONLY this JSON structure, no markdown, no extra text:
{
  "monthly_total": <integer>,
  "monthly_kwh": <integer>,
  "daily_avg": <number with 2 decimals>,
  "items": [
    {"name": "<name>", "monthly_cost": <integer>, "monthly_kwh": <integer>, "pct": <number 1 decimal>}
  ],
  "tips": [
    {"title": "<6 words max>", "body": "<2 sentences, specific and actionable>", "saves": "<e.g. $8-12/mo>"}
  ]
}
Rules: items sorted by cost desc, pct = (cost/total)*100, sum of items = monthly_total, exactly 3 tips targeting top 3 costs.`;

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1200,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error?.message || data.message || `API error (${res.status})`;
        throw new Error(msg);
      }
      const text = data.content?.find(b => b.type === "text")?.text || "";
      const clean = text.replace(/```json|```/g, "").trim();
      setResult(JSON.parse(clean));
      setStep(4);
    } catch (e) {
      const msg = e instanceof Error && e.message && !e.message.startsWith("Unexpected")
        ? e.message
        : "Something went wrong generating your breakdown. Please try again.";
      setError(msg);
    }
    setLoading(false);
  }

  return (
    <div style={s.wrap}>
      {/* Header */}
      <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:"1.75rem" }}>
        <div style={{ width:36, height:36, background:"#378ADD", borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>⚡</div>
        <div>
          <div style={{ fontSize:22, fontWeight:500, color:"var(--color-text-primary)", lineHeight:1.1 }}>Voltiq</div>
          <div style={{ fontSize:12, color:"var(--color-text-secondary)" }}>AI electricity cost advisor</div>
        </div>
        {step < 4 && (
          <div style={{ marginLeft:"auto", fontSize:12, color:"var(--color-text-secondary)" }}>Step {step} of 3</div>
        )}
      </div>

      {/* Progress bar */}
      {step < 4 && (
        <div style={{ display:"flex", gap:6, marginBottom:"1.75rem" }}>
          {[1,2,3].map(n => (
            <div key={n} style={{ flex:1, height:3, borderRadius:2,
              background: n < step ? "#378ADD" : n === step ? "#85B7EB" : "var(--color-border-tertiary)",
              transition:"background .2s" }} />
          ))}
        </div>
      )}

      {/* STEP 1 — Location */}
      {step === 1 && (
        <div>
          <div style={{ fontSize:18, fontWeight:500, color:"var(--color-text-primary)", marginBottom:4 }}>Where do you live?</div>
          <div style={{ fontSize:13, color:"var(--color-text-secondary)", marginBottom:"1.5rem" }}>We&apos;ll pull your utility&apos;s current rate automatically.</div>

          <label style={s.label}>Zip code</label>
          <input value={form.zip} placeholder="e.g. 33637" maxLength={5}
            onChange={e => set("zip", e.target.value.replace(/\D/g, "").slice(0,5))}
            style={{ width:"100%", marginBottom:"1.25rem" }} />

          <label style={s.label}>Utility company</label>
          <select value={form.utility} style={{ width:"100%", marginBottom:"1rem" }}
            onChange={e => { set("utility", e.target.value); set("isCustom", e.target.value.includes("Other")); }}>
            <option value="">Select your utility...</option>
            {UTILITIES.map(u => (
              <option key={u.name} value={u.name}>
                {u.name}{u.rate ? `  —  ~$${u.rate.toFixed(2)}/kWh` : ""}
              </option>
            ))}
          </select>

          {form.isCustom && (
            <>
              <label style={s.label}>Your rate ($/kWh) — check your bill</label>
              <input type="number" step="0.001" placeholder="e.g. 0.18" value={form.customRate}
                onChange={e => set("customRate", e.target.value)}
                style={{ width:"100%", marginBottom:"1rem" }} />
            </>
          )}

          {selUtil && !form.isCustom && (
            <div style={{ background:"var(--color-background-info)", color:"var(--color-text-info)", borderRadius:"var(--border-radius-md)", padding:"9px 14px", fontSize:12, marginBottom:"1rem" }}>
              Current rate: ~${selUtil.rate.toFixed(2)}/kWh — {selUtil.name}
            </div>
          )}

          <button type="button" disabled={!canNext1} onClick={() => setStep(2)} style={{ width:"100%", marginTop:4 }}>
            Next: your home →
          </button>
        </div>
      )}

      {/* STEP 2 — Home */}
      {step === 2 && (
        <div>
          <div style={{ fontSize:18, fontWeight:500, color:"var(--color-text-primary)", marginBottom:4 }}>Tell us about your home</div>
          <div style={{ fontSize:13, color:"var(--color-text-secondary)", marginBottom:"1.5rem" }}>Home size and layout are the two biggest drivers of your AC bill.</div>

          <label style={s.label}>Home type</label>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(130px,1fr))", gap:8, marginBottom:"1.5rem" }}>
            {["Apartment","Townhouse","Single-family home","Condo","Mobile home"].map(t => (
              <div key={t} role="button" tabIndex={0} onClick={() => set("homeType", t)} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); set("homeType", t); } }}
                style={{ padding:"10px 12px", fontSize:13,
                  fontWeight: form.homeType === t ? 500 : 400,
                  color: form.homeType === t ? "#0C447C" : "var(--color-text-primary)",
                  background: form.homeType === t ? "#E6F1FB" : "var(--color-background-primary)",
                  border: form.homeType === t ? "2px solid #378ADD" : "0.5px solid var(--color-border-tertiary)",
                  borderRadius:"var(--border-radius-md)", cursor:"pointer", transition:"all .15s" }}>
                {t}
              </div>
            ))}
          </div>

          <div style={s.row2}>
            <div>
              <label style={s.label}>Square footage</label>
              <select value={form.sqft} onChange={e => set("sqft", e.target.value)} style={{ width:"100%" }}>
                {["Under 600","600-900","900-1200","1200-1600","1600-2000","2000-2500","2500-3500","3500+"].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
            <div>
              <label style={s.label}>Number of floors</label>
              <select value={form.floors} onChange={e => set("floors", e.target.value)} style={{ width:"100%" }}>
                {["1","2","3+"].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
            <div>
              <label style={s.label}>Occupants</label>
              <select value={form.occupants} onChange={e => set("occupants", e.target.value)} style={{ width:"100%" }}>
                {["1","2","3","4","5","6+"].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
            <div>
              <label style={s.label}>AC thermostat setting</label>
              <select value={form.acTemp} onChange={e => set("acTemp", e.target.value)} style={{ width:"100%" }}>
                {["65","68","70","72","74","76","78","80"].map(v => <option key={v} value={v}>{v}°F</option>)}
              </select>
            </div>
          </div>

          <div style={{ display:"flex", gap:8, marginTop:4 }}>
            <button type="button" onClick={() => setStep(1)} style={{ flex:1 }}>← Back</button>
            <button type="button" disabled={!canNext2} onClick={() => setStep(3)} style={{ flex:2 }}>Next: appliances →</button>
          </div>
        </div>
      )}

      {/* STEP 3 — Appliances */}
      {step === 3 && (
        <div>
          <div style={{ fontSize:18, fontWeight:500, color:"var(--color-text-primary)", marginBottom:4 }}>What&apos;s in your home?</div>
          <div style={{ fontSize:13, color:"var(--color-text-secondary)", marginBottom:"1.5rem" }}>Check every appliance you own — even ones you rarely use.</div>

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:7, marginBottom:"1.5rem" }}>
            {APPLIANCES.map(a => {
              const on = form.appliances.includes(a.id);
              return (
                <div key={a.id} role="button" tabIndex={0} onClick={() => toggleAppl(a.id)} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleAppl(a.id); } }}
                  style={{ display:"flex", alignItems:"center", gap:9, padding:"9px 12px",
                    background: on ? "#E6F1FB" : "var(--color-background-primary)",
                    border: on ? "2px solid #378ADD" : "0.5px solid var(--color-border-tertiary)",
                    borderRadius:"var(--border-radius-md)", cursor:"pointer", transition:"all .15s", userSelect:"none" }}>
                  <div style={{ width:14, height:14, borderRadius:3, flexShrink:0,
                    background: on ? "#378ADD" : "var(--color-background-secondary)",
                    border: on ? "none" : "0.5px solid var(--color-border-secondary)",
                    transition:"background .15s" }} />
                  <span style={{ fontSize:12, fontWeight: on ? 500 : 400,
                    color: on ? "#0C447C" : "var(--color-text-primary)" }}>{a.label}</span>
                </div>
              );
            })}
          </div>

          {form.appliances.includes("desktop_pc") && (
            <div style={{ marginBottom:"1.25rem" }}>
              <label style={s.label}>Describe your PC setup</label>
              <select value={form.pcType} onChange={e => set("pcType", e.target.value)} style={{ width:"100%" }}>
                <option value="1 basic laptop, used a few hours/day">1 basic laptop, used a few hours/day</option>
                <option value="1 mid-range desktop, used several hours/day">1 mid-range desktop PC</option>
                <option value="1 high-end gaming PC (RTX 3080+), on most of the day">1 high-end gaming PC (RTX 3080+), on most of the day</option>
                <option value="2 mid-range gaming PCs, both on most of the day">2 mid-range gaming PCs, on most of the day</option>
                <option value="2 high-end gaming PCs (RTX 3080+), both on most of the day">2 high-end gaming PCs, on most of the day</option>
              </select>
            </div>
          )}

          <div style={s.row2}>
            <div>
              <label style={s.label}>Laundry frequency</label>
              <select value={form.laundryFreq} onChange={e => set("laundryFreq", e.target.value)} style={{ width:"100%" }}>
                {["Rarely / laundromat","Once a week","2-3x per week","Almost daily"].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
            <div>
              <label style={s.label}>Hot water usage</label>
              <select value={form.hotWater} onChange={e => set("hotWater", e.target.value)} style={{ width:"100%" }}>
                <option value="low — quick showers, mostly cold water">Low — quick showers</option>
                <option value="normal — 1-2 showers each per day, some dishes">Normal — 1-2 showers/day</option>
                <option value="high — long or multiple showers, frequent hot water use">High — long/frequent showers</option>
              </select>
            </div>
          </div>

          {error && <div style={{ color:"var(--color-text-danger)", fontSize:13, marginBottom:"1rem" }}>{error}</div>}

          <div style={{ display:"flex", gap:8, marginTop:4 }}>
            <button type="button" onClick={() => setStep(2)} style={{ flex:1 }}>← Back</button>
            <button type="button" disabled={!canGo} onClick={generate} style={{ flex:2 }}>
              {loading ? "Analyzing your home..." : "Generate my breakdown ⚡"}
            </button>
          </div>
        </div>
      )}

      {/* STEP 4 — Results */}
      {step === 4 && result && (
        <div>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"1.5rem", flexWrap:"wrap", gap:8 }}>
            <div>
              <div style={{ fontSize:18, fontWeight:500, color:"var(--color-text-primary)" }}>Your electricity breakdown</div>
              <div style={{ fontSize:12, color:"var(--color-text-secondary)", marginTop:2 }}>
                {form.utility} · {form.zip} · {form.homeType} · {form.sqft} sq ft
              </div>
            </div>
            <button type="button" onClick={() => { setStep(1); setResult(null); setError(""); }}>Start over</button>
          </div>

          {/* Summary row */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,minmax(0,1fr))", gap:8, marginBottom:"1.5rem" }}>
            <div style={s.card}>
              <div style={s.cardLabel}>Est. monthly bill</div>
              <div style={s.cardVal}>${result.monthly_total}</div>
              <div style={s.cardSub}>${result.daily_avg}/day</div>
            </div>
            <div style={s.card}>
              <div style={s.cardLabel}>Monthly usage</div>
              <div style={s.cardVal}>{result.monthly_kwh}</div>
              <div style={s.cardSub}>kWh · ${rate.toFixed(2)}/kWh</div>
            </div>
            <div style={s.card}>
              <div style={s.cardLabel}>Biggest cost</div>
              <div style={{ fontSize:15, fontWeight:500, color:"var(--color-text-primary)", marginBottom:2 }}>{result.items[0]?.name}</div>
              <div style={s.cardSub}>${result.items[0]?.monthly_cost}/mo · {result.items[0]?.pct}%</div>
            </div>
          </div>

          {/* Donut + breakdown */}
          <div style={{ display:"grid", gridTemplateColumns:"180px 1fr", gap:"1.25rem", alignItems:"start", marginBottom:"1.5rem" }}>
            <div>
              <ResponsiveContainer width={180} height={180}>
                <PieChart>
                  <Pie data={result.items} dataKey="monthly_cost" nameKey="name" cx={90} cy={90}
                    innerRadius={50} outerRadius={82} paddingAngle={2}>
                    {result.items.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v, n) => [`$${v}/mo`, n]} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ textAlign:"center", marginTop:4 }}>
                <div style={{ fontSize:20, fontWeight:500, color:"var(--color-text-primary)" }}>${result.monthly_total}</div>
                <div style={{ fontSize:11, color:"var(--color-text-secondary)" }}>per month</div>
              </div>
            </div>

            <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
              {result.items.map((item, i) => (
                <div key={i} style={{ display:"grid", gridTemplateColumns:"10px 1fr 60px 40px", gap:8, alignItems:"center",
                  padding:"7px 10px", border:"0.5px solid var(--color-border-tertiary)",
                  borderRadius:"var(--border-radius-md)", background:"var(--color-background-primary)" }}>
                  <div style={{ width:10, height:10, borderRadius:"50%", background:COLORS[i % COLORS.length] }} />
                  <div>
                    <div style={{ fontSize:12, fontWeight:500, color:"var(--color-text-primary)", lineHeight:1.2 }}>{item.name}</div>
                    <div style={{ fontSize:10, color:"var(--color-text-secondary)" }}>{item.monthly_kwh} kWh/mo</div>
                  </div>
                  <div>
                    <div style={{ background:"var(--color-border-tertiary)", borderRadius:2, height:4, overflow:"hidden" }}>
                      <div style={{ height:4, borderRadius:2, background:COLORS[i % COLORS.length], width:`${Math.min(item.pct,100)}%`, transition:"width .4s" }} />
                    </div>
                    <div style={{ fontSize:10, color:"var(--color-text-secondary)", marginTop:2 }}>{item.pct}%</div>
                  </div>
                  <div style={{ fontSize:13, fontWeight:500, textAlign:"right", color:COLORS[i % COLORS.length] }}>${item.monthly_cost}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Savings tips */}
          <div style={{ fontSize:13, fontWeight:500, color:"var(--color-text-secondary)", marginBottom:8 }}>Top savings opportunities</div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,minmax(0,1fr))", gap:8 }}>
            {result.tips?.map((tip, i) => (
              <div key={i} style={{ background:"var(--color-background-secondary)", borderRadius:"var(--border-radius-md)",
                padding:".8rem 1rem", borderTop:`3px solid ${COLORS[i]}` }}>
                <div style={{ fontSize:12, fontWeight:500, color:"var(--color-text-primary)", marginBottom:5 }}>{tip.title}</div>
                <div style={{ fontSize:11, color:"var(--color-text-secondary)", lineHeight:1.55, marginBottom:6 }}>{tip.body}</div>
                <div style={{ fontSize:12, fontWeight:500, color:"var(--color-text-success)" }}>Save {tip.saves}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
