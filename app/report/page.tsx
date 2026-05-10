"use client";

export const dynamic = "force-dynamic";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { pricingCatalog as defaultCatalog, ToolPricing } from "../../data/pricing";

function ReportPageContent() {
  const searchParams = useSearchParams();
  const params = Object.fromEntries(Array.from(searchParams.entries()));
  const [copied, setCopied] = useState(false);
  const [catalog, setCatalog] = useState<ToolPricing[]>(defaultCatalog);

  // Load pricing from localStorage on mount (client-side only)
  useEffect(() => {
    const stored = localStorage.getItem("pricing_catalog");
    if (stored) {
      try {
        setCatalog(JSON.parse(stored));
      } catch {
        setCatalog(defaultCatalog);
      }
    }
  }, []);

  function downloadPDF() {
    // Simple approach: open print dialog so user can save as PDF
    window.print();
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      // ignore
    }
  }

  return (
    <div className="min-h-screen p-8 bg-zinc-50 dark:bg-black font-sans">
      <main className="max-w-4xl mx-auto bg-white dark:bg-[#0b0b0b] rounded shadow p-6 print:p-0">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">Audit Report</h1>
            <p className="text-zinc-600 dark:text-zinc-300">Shareable report generated from inputs.</p>
          </div>
          <div className="flex gap-2">
            <button onClick={downloadPDF} className="btn-primary">Download PDF</button>
            <button onClick={copyLink} className="btn-outline">{copied ? "Link copied" : "Copy Link"}</button>
          </div>
        </header>

        <section className="mb-6">
          <h2 className="font-semibold mb-2">Client details</h2>
          <dl className="grid grid-cols-1 gap-2">
            {Object.entries(params).map(([k, v]) => (
              <div key={k} className="flex justify-between border-b py-2">
                <dt className="font-medium text-zinc-700 dark:text-zinc-200">{k}</dt>
                <dd className="text-zinc-500 dark:text-zinc-400">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mb-6">
          <h2 className="font-semibold mb-2">Pricing reference (API / Plans)</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className="border-b py-2">Tool</th>
                  <th className="border-b py-2">Plan</th>
                  <th className="border-b py-2">Monthly (USD)</th>
                  <th className="border-b py-2">Source</th>
                </tr>
              </thead>
              <tbody>
                {catalog.map((tool) => (
                  Object.entries(tool.plans).map(([planName, price]) => (
                    <tr key={`${tool.key}-${planName}`} className="border-b">
                      <td className="py-2 align-top">{tool.name}</td>
                      <td className="py-2 align-top">{planName}</td>
                      <td className="py-2 align-top">${price.toFixed(2)}</td>
                      <td className="py-2 align-top">
                        {tool.source ? (
                          <a href={tool.source} target="_blank" rel="noreferrer" className="text-blue-600">Source</a>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  ))
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Findings intentionally removed; recommendations appear on the audit/results page */}
      </main>
    </div>
  );
}

export default function ReportPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <ReportPageContent />
    </Suspense>
  );
}
