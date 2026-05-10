import { ToolPricing } from "../data/pricing";

export type PerToolRecommendation = {
  tool: string;
  seats: number;
  currentTotal: number;
  currentPerSeat: number;
  matchName: string | null;
  recommendedPlan: string | null;
  recommendedPrice: number | null;
  altTotal: number | null;
  savings: number;
  savingsPerSeat: number;
  reason: string;
  source: string | null;
};

function normalize(s: string) {
  return (s || "").toString().trim().toLowerCase();
}

export function matchCatalog(name: string, catalog: ToolPricing[] | undefined) {
  if (!catalog) return undefined;
  const tn = normalize(name);
  return catalog.find((c) => {
    const n = normalize(c.name);
    const k = normalize(c.key);
    return n === tn || k === tn || tn.includes(k) || k.includes(tn);
  });
}

export function computePerToolRecommendation(
  toolName: string,
  spend: number,
  teamSize: number,
  catalog?: ToolPricing[]
): PerToolRecommendation {
  const seats = Math.max(1, Math.floor(teamSize || 1));
  const currentTotal = Number(spend || 0);
  const currentPerSeat = currentTotal / seats;

  const match = matchCatalog(toolName, catalog || []);
  if (match) {
    const entries = Object.entries(match.plans);
    const [cheapestPlanName, cheapestPrice] = entries.reduce((acc, cur) => (cur[1] < acc[1] ? cur : acc), entries[0]);
    const altTotal = cheapestPrice * seats;
    const savings = Math.max(0, currentTotal - altTotal);
    const savingsPerSeat = Math.max(0, currentPerSeat - cheapestPrice);
    const reason = savings > 0
      ? `Published ${cheapestPlanName} plan is ${cheapestPrice.toFixed(2)} per seat (source: ${match.source}) — lower than your ${currentPerSeat.toFixed(2)} per-seat cost.`
      : `No lower-priced published plan found in our catalog for ${match.name} (source: ${match.source}).`;

    return {
      tool: toolName,
      seats,
      currentTotal,
      currentPerSeat,
      matchName: match.name,
      recommendedPlan: cheapestPlanName,
      recommendedPrice: cheapestPrice,
      altTotal,
      savings,
      savingsPerSeat,
      reason,
      source: match.source || null,
    };
  }

  return {
    tool: toolName,
    seats,
    currentTotal,
    currentPerSeat,
    matchName: null,
    recommendedPlan: null,
    recommendedPrice: null,
    altTotal: null,
    savings: 0,
    savingsPerSeat: 0,
    reason: `No published pricing found in our catalog for ${toolName}.`,
    source: null,
  };
}

export function computeTotalSavings(recs: PerToolRecommendation[]) {
  return recs.reduce((s, r) => s + (r.savings || 0), 0);
}

export function computeDowngradeSuggestion(plan: string, perSeat: number, teamSize: number, catalog?: ToolPricing[]) {
  if (plan !== "pro") return null;
  const values = (catalog || []).flatMap((c) => Object.values(c.plans));
  const avg = values.length ? (values.reduce((a, b) => a + b, 0) / values.length) : 40;
  const basic = avg * 0.6;
  const savingsPerSeat = avg - basic;
  if (savingsPerSeat > 0 && perSeat >= avg) {
    return { from: "Pro", to: "Basic", monthlySavings: savingsPerSeat * Math.max(1, teamSize) };
  }
  return null;
}

export default {
  matchCatalog,
  computePerToolRecommendation,
  computeTotalSavings,
  computeDowngradeSuggestion,
};
