/** Monthly $/category tiers for “Interpreting your results” (muted, not neon). */

export function costTierClass(monthlyCost) {
  const n = typeof monthlyCost === "number" ? monthlyCost : Number.parseFloat(String(monthlyCost));
  if (!Number.isFinite(n)) return "voltiq-cost-tier--medium";
  if (n < 20) return "voltiq-cost-tier--low";
  if (n <= 50) return "voltiq-cost-tier--medium";
  return "voltiq-cost-tier--high";
}
