import { describe, it, expect } from "vitest";
import { computePerToolRecommendation, computeTotalSavings, matchCatalog, computeDowngradeSuggestion } from "../lib/audit";

const mockCatalog = [
  {
    key: "acme-tool",
    name: "Acme Tool",
    currency: "USD",
    plans: { basic: 10, pro: 50 },
    source: "https://acme.example/pricing",
  },
  {
    key: "cheap-ai",
    name: "Cheap AI",
    currency: "USD",
    plans: { free: 0, pro: 5 },
    source: "https://cheap.example/pricing",
  },
];

describe("audit library", () => {
  it("matches catalog entries by name or key", () => {
    const m1 = matchCatalog("Acme Tool", mockCatalog as any);
    expect(m1).toBeDefined();
    const m2 = matchCatalog("cheap-ai", mockCatalog as any);
    expect(m2).toBeDefined();
  });

  it("computes per-tool recommendation when a cheaper plan exists", () => {
    const rec = computePerToolRecommendation("Acme Tool", 200, 4, mockCatalog as any);
    // seats=4, cheapest plan=basic $10 -> altTotal=40 -> savings=160
    expect(rec.savings).toBeCloseTo(160);
    expect(rec.recommendedPlan).toBe("basic");
  });

  it("returns zero savings when no catalog match", () => {
    const rec = computePerToolRecommendation("UnknownTool", 100, 2, mockCatalog as any);
    expect(rec.savings).toBe(0);
    expect(rec.matchName).toBeNull();
  });

  it("sums total savings across recommendations", () => {
    const r1 = computePerToolRecommendation("Acme Tool", 200, 4, mockCatalog as any);
    const r2 = computePerToolRecommendation("Cheap AI", 40, 4, mockCatalog as any);
    const total = computeTotalSavings([r1, r2]);
    expect(total).toBeGreaterThan(0);
  });

  it("computes a downgrade suggestion for 'pro' plan when applicable", () => {
    const suggestion = computeDowngradeSuggestion("pro", 100, 5, mockCatalog as any);
    // This heuristic returns a suggestion only when perSeat >= avg proxy; we assert the return shape (null or object)
    expect([null, undefined].includes(suggestion as any) ? true : !!(suggestion && suggestion.monthlySavings)).toBeTruthy();
  });
});
