"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { pricingCatalog, ToolPricing } from "../../../data/pricing";

export default function AdminPricingPage() {
  const router = useRouter();
  const [catalog, setCatalog] = useState<ToolPricing[]>([]);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  useEffect(() => {
    // Load from localStorage if available, otherwise use default
    const stored = localStorage.getItem("pricing_catalog");
    if (stored) {
      try {
        setCatalog(JSON.parse(stored));
      } catch {
        setCatalog(pricingCatalog);
      }
    } else {
      setCatalog(pricingCatalog);
    }

    // Load last updated timestamp
    const lastUpdateTime = localStorage.getItem("pricing_last_updated");
    if (lastUpdateTime) {
      setLastUpdated(lastUpdateTime);
    }

    setLoading(false);
  }, []);

  function updateToolPlan(toolIdx: number, planName: string, newPrice: number) {
    const newCatalog = [...catalog];
    newCatalog[toolIdx].plans[planName] = newPrice;
    setCatalog(newCatalog);
  }

  function addPlan(toolIdx: number, planName: string) {
    if (!planName || catalog[toolIdx].plans[planName] !== undefined) return;
    const newCatalog = [...catalog];
    newCatalog[toolIdx].plans[planName] = 0;
    setCatalog(newCatalog);
  }

  function removePlan(toolIdx: number, planName: string) {
    const newCatalog = [...catalog];
    delete newCatalog[toolIdx].plans[planName];
    setCatalog(newCatalog);
  }

  function addTool() {
    const newTool: ToolPricing = {
      key: `custom-${Date.now()}`,
      name: "New Tool",
      currency: "USD",
      plans: { basic: 0 },
    };
    setCatalog([...catalog, newTool]);
  }

  function removeTool(idx: number) {
    setCatalog(catalog.filter((_, i) => i !== idx));
  }

  function saveCatalog() {
    localStorage.setItem("pricing_catalog", JSON.stringify(catalog));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function resetCatalog() {
    if (confirm("Reset to default pricing?")) {
      setCatalog(pricingCatalog);
      localStorage.removeItem("pricing_catalog");
    }
  }

  async function fetchLivePricing() {
    setFetching(true);
    try {
      const res = await fetch("/api/pricing/update", { method: "POST" });
      const data = await res.json();

      if (data.success && data.data) {
        // Merge live data into catalog
        const updated = catalog.map((tool) => {
          const vendorData = Object.values(data.data).find(
            (v: any) => v.name && v.name.toLowerCase().includes(tool.name.split(" ")[0].toLowerCase())
          );
          if (vendorData && (vendorData as any).plans) {
            return { ...tool, plans: (vendorData as any).plans };
          }
          return tool;
        });
        setCatalog(updated);
        setLastUpdated(data.timestamp);
        localStorage.setItem("pricing_last_updated", data.timestamp);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } catch (err) {
      console.error("Error fetching live pricing:", err);
      alert("Failed to fetch live pricing");
    } finally {
      setFetching(false);
    }
  }

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="min-h-screen p-8 bg-zinc-50 dark:bg-black font-sans">
      <main className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Admin — Pricing Catalog</h1>
          <button className="btn-outline" onClick={() => router.push("/")}>
            Back
          </button>
        </div>

        <div className="mb-6 flex gap-2">
          <button className="btn-primary" onClick={saveCatalog}>
            {saved ? "✓ Saved" : "Save Changes"}
          </button>
          <button className="btn-outline" onClick={addTool}>
            + Add Tool
          </button>
          <button
            className="btn-outline"
            onClick={fetchLivePricing}
            disabled={fetching}
          >
            {fetching ? "Fetching..." : "🔄 Fetch Live Pricing"}
          </button>
          <button className="btn-outline" onClick={resetCatalog}>
            Reset to Default
          </button>
        </div>

        {lastUpdated && (
          <div className="mb-4 p-2 bg-blue-50 dark:bg-blue-900/30 rounded text-sm text-zinc-600">
            Last updated: {new Date(lastUpdated).toLocaleString()}
          </div>
        )}

        <div className="grid gap-6">
          {catalog.map((tool, toolIdx) => (
            <div key={tool.key} className="bg-white dark:bg-[#0b0b0b] rounded shadow p-4">
              <div className="flex items-center justify-between mb-4">
                <input
                  type="text"
                  value={tool.name}
                  onChange={(e) => {
                    const newCatalog = [...catalog];
                    newCatalog[toolIdx].name = e.target.value;
                    setCatalog(newCatalog);
                  }}
                  className="input font-semibold text-lg flex-1"
                />
                <button
                  className="btn-outline text-red-600 ml-2"
                  onClick={() => removeTool(toolIdx)}
                >
                  Remove
                </button>
              </div>

              <div className="mb-4">
                <label className="text-sm text-zinc-600">Key:</label>
                <input
                  type="text"
                  value={tool.key}
                  onChange={(e) => {
                    const newCatalog = [...catalog];
                    newCatalog[toolIdx].key = e.target.value;
                    setCatalog(newCatalog);
                  }}
                  className="input w-full"
                />
              </div>

              <div className="mb-4">
                <label className="text-sm text-zinc-600">Source URL:</label>
                <input
                  type="url"
                  value={tool.source || ""}
                  onChange={(e) => {
                    const newCatalog = [...catalog];
                    newCatalog[toolIdx].source = e.target.value;
                    setCatalog(newCatalog);
                  }}
                  className="input w-full"
                />
              </div>

              <div className="mb-4">
                <h3 className="font-semibold mb-2">Plans</h3>
                <div className="grid grid-cols-3 gap-2">
                  {Object.entries(tool.plans).map(([planName, price]) => (
                    <div key={planName} className="flex items-center gap-2 p-2 bg-zinc-100 dark:bg-zinc-800 rounded">
                      <label className="text-sm flex-1">{planName}</label>
                      <input
                        type="number"
                        min="0"
                        value={price}
                        onChange={(e) => updateToolPlan(toolIdx, planName, Number(e.target.value))}
                        className="input w-20"
                      />
                      <button
                        className="text-red-600 text-sm"
                        onClick={() => removePlan(toolIdx, planName)}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  id={`new-plan-${toolIdx}`}
                  placeholder="New plan name"
                  className="input flex-1"
                />
                <button
                  className="btn-outline"
                  onClick={() => {
                    const input = document.getElementById(`new-plan-${toolIdx}`) as HTMLInputElement;
                    if (input?.value) {
                      addPlan(toolIdx, input.value);
                      input.value = "";
                    }
                  }}
                >
                  Add Plan
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
