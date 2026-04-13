import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { costTierClass } from "./costTier.js";

/**
 * Lazy-loaded: keeps Recharts off the initial bundle until results render.
 */
export default function VoltiqResultsVisual({ items, monthlyTotal, colors }) {
  if (!items?.length) return null;

  return (
    <>
      <table className="voltiq-sr-only" id="voltiq-breakdown-sr">
        <caption>Electricity cost breakdown by category</caption>
        <thead>
          <tr>
            <th scope="col">Category</th>
            <th scope="col">Monthly kWh</th>
            <th scope="col">Share</th>
            <th scope="col">Monthly cost</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => (
            <tr key={i}>
              <td>{item.name}</td>
              <td>{item.monthly_kwh}</td>
              <td>{item.pct}%</td>
              <td>${item.monthly_cost}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="voltiq-chart-row" aria-describedby="voltiq-breakdown-sr">
        <div>
          <ResponsiveContainer width={180} height={180}>
            <PieChart>
              <Pie
                data={items}
                dataKey="monthly_cost"
                nameKey="name"
                cx={90}
                cy={90}
                innerRadius={50}
                outerRadius={82}
                paddingAngle={2}
              >
                {items.map((_, i) => (
                  <Cell key={i} fill={colors[i % colors.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v, n) => [`$${v}/mo`, n]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="voltiq-chart-total">
            <div className="voltiq-chart-total__amount">${monthlyTotal}</div>
            <div className="voltiq-chart-total__label">per month</div>
          </div>
        </div>

        <div className="voltiq-chart-list">
          {items.map((item, i) => {
            const pct = Math.min(Number(item.pct) || 0, 100);
            return (
              <div
                key={i}
                className={`voltiq-breakdown-row ${costTierClass(item.monthly_cost)}`}
              >
                <div className="voltiq-breakdown-row__swatch" style={{ background: colors[i % colors.length] }} aria-hidden="true" />
                <div className="voltiq-breakdown-row__main">
                  <div className="voltiq-breakdown-row__name">{item.name}</div>
                  <div className="voltiq-breakdown-row__kwh">{item.monthly_kwh} kWh/mo</div>
                </div>
                <div className="voltiq-breakdown-row__bar">
                  <div className="voltiq-bar-track">
                    <div
                      className="voltiq-bar-fill"
                      style={{
                        background: colors[i % colors.length],
                        transform: `scaleX(${pct / 100})`,
                      }}
                    />
                  </div>
                  <div className="voltiq-breakdown-row__pct">{item.pct}%</div>
                </div>
                <div className="voltiq-breakdown-row__cost">${item.monthly_cost}</div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
