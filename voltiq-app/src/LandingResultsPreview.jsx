import { useCallback, useId, useState } from "react";

const COST_ROWS = [
  { id: "ac", name: "Cooling & AC", pct: 42, value: 78.54, tone: "blue" },
  { id: "water", name: "Hot water", pct: 18, value: 33.66, tone: "amber" },
  { id: "kitchen", name: "Kitchen", pct: 14, value: 26.18, tone: "blue" },
  { id: "always", name: "Always on", pct: 12, value: 22.44, tone: "muted" },
  { id: "other", name: "Everything else", pct: 14, value: 26.18, tone: "muted" },
];

const USAGE_ROWS = [
  { id: "ac", name: "Cooling & AC", pct: 38, value: 612, unit: "kWh", tone: "blue" },
  { id: "water", name: "Hot water", pct: 20, value: 322, unit: "kWh", tone: "amber" },
  { id: "kitchen", name: "Kitchen", pct: 16, value: 258, unit: "kWh", tone: "blue" },
  { id: "always", name: "Always on", pct: 14, value: 225, unit: "kWh", tone: "muted" },
  { id: "other", name: "Everything else", pct: 12, value: 193, unit: "kWh", tone: "muted" },
];

function toneVar(tone) {
  if (tone === "amber") return "var(--brand-amber)";
  if (tone === "muted") return "color-mix(in oklch, var(--color-text-secondary) 55%, var(--brand-blue) 45%)";
  return "var(--brand-blue)";
}

export default function LandingResultsPreview() {
  const [mode, setMode] = useState("cost");
  const [selected, setSelected] = useState("ac");
  const tabId = useId();

  const rows = mode === "cost" ? COST_ROWS : USAGE_ROWS;
  const selectedRow = rows.find(r => r.id === selected) ?? rows[0];

  const onKeyTabs = useCallback(
    e => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      setMode(m => (m === "cost" ? "usage" : "cost"));
    },
    [],
  );

  return (
    <div className="voltiq-landing__preview">
      <div className="voltiq-landing__preview-chrome" aria-hidden="true">
        <span className="voltiq-landing__preview-dot" />
        <span className="voltiq-landing__preview-dot" />
        <span className="voltiq-landing__preview-dot" />
        <span className="voltiq-landing__preview-chrome-title">Voltiq — sample breakdown</span>
      </div>

      <div className="voltiq-landing__preview-metrics" role="presentation">
        <div className="voltiq-landing__preview-metric voltiq-landing__preview-metric--bill">
          <span className="voltiq-landing__preview-metric-label">Est. monthly bill</span>
          <span className="voltiq-landing__preview-metric-value">$187</span>
          <span className="voltiq-landing__preview-metric-sub">$6.12/day</span>
        </div>
        <div className="voltiq-landing__preview-metric">
          <span className="voltiq-landing__preview-metric-label">Modeled kWh</span>
          <span className="voltiq-landing__preview-metric-value">1,610</span>
          <span className="voltiq-landing__preview-metric-sub">this month</span>
        </div>
        <div className="voltiq-landing__preview-metric voltiq-landing__preview-metric--peak">
          <span className="voltiq-landing__preview-metric-label">Peak hint</span>
          <span className="voltiq-landing__preview-metric-value">Summer</span>
          <span className="voltiq-landing__preview-metric-sub">AC-heavy</span>
        </div>
      </div>

      <div
        className="voltiq-landing__preview-tabs"
        role="tablist"
        aria-label="Sample breakdown view"
        onKeyDown={onKeyTabs}
      >
        <button
          type="button"
          id={`${tabId}-cost`}
          role="tab"
          aria-selected={mode === "cost"}
          aria-controls={`${tabId}-panel`}
          className={"voltiq-landing__preview-tab" + (mode === "cost" ? " voltiq-landing__preview-tab--active" : "")}
          onClick={() => setMode("cost")}
        >
          By cost
        </button>
        <button
          type="button"
          id={`${tabId}-usage`}
          role="tab"
          aria-selected={mode === "usage"}
          aria-controls={`${tabId}-panel`}
          className={"voltiq-landing__preview-tab" + (mode === "usage" ? " voltiq-landing__preview-tab--active" : "")}
          onClick={() => setMode("usage")}
        >
          By usage
        </button>
      </div>

      <div
        id={`${tabId}-panel`}
        role="tabpanel"
        aria-labelledby={mode === "cost" ? `${tabId}-cost` : `${tabId}-usage`}
        className="voltiq-landing__preview-panel"
      >
        <p className="voltiq-landing__preview-hint">
          <strong>Try it:</strong> tap a row to see how the bar highlights—same idea as the live results.
        </p>
        <ul className="voltiq-landing__preview-rows">
          {rows.map(row => {
            const active = row.id === selected;
            return (
              <li key={row.id}>
                <button
                  type="button"
                  className={"voltiq-landing__preview-row" + (active ? " voltiq-landing__preview-row--active" : "")}
                  onClick={() => setSelected(row.id)}
                  aria-pressed={active}
                >
                  <span
                    className="voltiq-landing__preview-swatch"
                    style={{ background: toneVar(row.tone) }}
                  />
                  <span className="voltiq-landing__preview-name">{row.name}</span>
                  <span className="voltiq-landing__preview-bar-wrap">
                    <span
                      className={
                        "voltiq-landing__preview-bar" + (active ? " voltiq-landing__preview-bar--active" : "")
                      }
                      style={{
                        width: `${row.pct}%`,
                        background: toneVar(row.tone),
                        opacity: active ? 1 : 0.55,
                      }}
                    />
                  </span>
                  <span className="voltiq-landing__preview-pct">{row.pct}%</span>
                  <span className="voltiq-landing__preview-amount">
                    {mode === "cost" ? `$${row.value}` : `${row.value} kWh`}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="voltiq-landing__preview-detail" aria-live="polite">
          <span className="voltiq-landing__preview-detail-label">{selectedRow.name}</span>
          {mode === "cost"
            ? ` is about ${selectedRow.pct}% of this sample bill (~$${Math.round(selectedRow.value)}). Your real split depends on your home.`
            : ` is about ${selectedRow.pct}% of modeled usage (${selectedRow.value} kWh in this sample).`}
        </p>
      </div>
    </div>
  );
}
