import { pricingCatalog as defaultCatalog, ToolPricing } from "./pricing";

export function getPricingCatalog(): ToolPricing[] {
  // This runs on client only; use default for SSR
  if (typeof window === "undefined") {
    return defaultCatalog;
  }

  const stored = localStorage.getItem("pricing_catalog");
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return defaultCatalog;
    }
  }
  return defaultCatalog;
}
