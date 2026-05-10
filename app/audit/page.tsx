"use client";

export const dynamic = "force-dynamic";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { pricingCatalog as defaultCatalog, ToolPricing } from "../../data/pricing";

function AuditPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const params = Object.fromEntries(Array.from(searchParams.entries()));
  const [catalog, setCatalog] = useState<ToolPricing[]>(defaultCatalog);
  const [captureOpen, setCaptureOpen] = useState(false);
  const [captureEmail, setCaptureEmail] = useState("");
  const [notifyCompany, setNotifyCompany] = useState("");
  const [notifyRole, setNotifyRole] = useState("");
  const [notifyTeamSize, setNotifyTeamSize] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [captureLoading, setCaptureLoading] = useState(false);
  const [captureError, setCaptureError] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);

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

  const toolsRaw = (params.tools || "").toString().toLowerCase();
  const plan = (params.plan || "").toString().toLowerCase();
  const monthlySpend = Number(params.monthlySpend || 0);
  const teamSize = Math.max(1, Number(params.teamSize) || 1);
  const primaryUseCase = (params.primaryUseCase || "").toString();

  // Parse per-tool spend breakdown: "tool1|$50,tool2|$30"
  const toolBreakdown = toolsRaw
    .split(",")
    .map((item) => {
      const [name, spend] = item.trim().split("|");
      return { name: name?.trim() || "", spend: Number(spend) || 0 };
    })
    .filter((t) => t.name);

  const perSeat = monthlySpend / teamSize;

  // Find primary tool from breakdown
  const primaryTool = toolBreakdown.length > 0 ? toolBreakdown[0].name : "unknown";
  const detectedTool = primaryTool || "unknown";

  // Build per-tool recommendations using the pricing catalog
  const perToolRecommendations = toolBreakdown.map((t) => {
    const seats = Math.max(1, teamSize);
    const currentTotal = t.spend;
    const currentPerSeat = currentTotal / seats;

    // try to find a catalog entry that matches this tool name
    const match = catalog.find((c) => {
      const n = c.name.toLowerCase();
      const k = c.key.toLowerCase();
      const tn = t.name.toLowerCase();
      return n === tn || k === tn || tn.includes(k) || k.includes(tn);
    });

    if (match) {
      const entries = Object.entries(match.plans);
      const [cheapestPlanName, cheapestPrice] = entries.reduce((acc, cur) => (cur[1] < acc[1] ? cur : acc), entries[0]);
      const altTotal = cheapestPrice * seats;
      const savings = currentTotal - altTotal;
      const savingsPerSeat = currentPerSeat - cheapestPrice;

      const reason = savings > 0
        ? `Published ${cheapestPlanName} plan is ${cheapestPrice.toFixed(2)} per seat (source: ${match.source}) — lower than your ${currentPerSeat.toFixed(2)} per-seat cost.`
        : `No lower-priced published plan found in our catalog for ${match.name} (source: ${match.source}).`;

      return {
        tool: t.name,
        seats,
        currentTotal,
        currentPerSeat,
        matchName: match.name,
        recommendedPlan: cheapestPlanName,
        recommendedPrice: cheapestPrice,
        altTotal,
        savings: savings > 0 ? savings : 0,
        savingsPerSeat: savingsPerSeat > 0 ? savingsPerSeat : 0,
        reason,
        source: match.source,
      };
    }

    // no match in catalog — surface a neutral recommendation
    return {
      tool: t.name,
      seats,
      currentTotal,
      currentPerSeat,
      matchName: null,
      recommendedPlan: null,
      recommendedPrice: null,
      altTotal: null,
      savings: 0,
      savingsPerSeat: 0,
      reason: `No published pricing found in our catalog for ${t.name}. Consider adding the vendor pricing to admin catalog for precise recommendations.`,
      source: null,
    } as const;
  });

  // Downgrade suggestion: simple heuristic using average plan tiers across catalog
  let downgradeSuggestion: { from: string; to: string; monthlySavings: number } | null = null;
  if (plan === "pro") {
    // try using the catalog averages if present
    const allPlanValues = Object.values(catalog).flatMap((c) => Object.values(c.plans));
    const avg = allPlanValues.length ? allPlanValues.reduce((a, b) => a + b, 0) / allPlanValues.length : 40;
    const basic = avg * 0.6;
    const fromCost = avg; // rough proxy for 'pro'
    const toCost = basic;
    const savingsPerSeat = fromCost - toCost;
    if (savingsPerSeat > 0 && perSeat >= fromCost) {
      downgradeSuggestion = { from: "Pro", to: "Basic", monthlySavings: savingsPerSeat * teamSize };
    }
  }

  function goToReport() {
    router.push(`/report?${searchParams.toString()}`);
  }

  // Total potential savings: sum of per-tool savings or downgrade suggestion
  const sumToolSavings = perToolRecommendations.reduce((s, r) => s + r.savings, 0);
  const potentialMonthlySavings = Math.max(sumToolSavings, downgradeSuggestion ? downgradeSuggestion.monthlySavings : 0);
  const potentialAnnualSavings = potentialMonthlySavings * 12;

  const bookingUrl = process.env.NEXT_PUBLIC_CREDEX_BOOKING_URL || "mailto:hello@credex.ai?subject=Credex%20consultation%20request";
  const showConsultationCta = potentialMonthlySavings >= 500;

  async function captureReport() {
    setCaptureLoading(true);
    setCaptureError(null);
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: captureEmail,
          payload: {
            inputs: {
              plan,
              teamSize,
              primaryUseCase,
              monthlySpend,
              tools: toolBreakdown,
            },
            summary: {
              detectedTool,
              primaryTool,
              perToolRecommendations,
              downgradeSuggestion,
              potentialMonthlySavings,
              potentialAnnualSavings,
              topAlternatives: perToolRecommendations
                .slice()
                .sort((a, b) => b.savings - a.savings)
                .slice(0, 3),
            },
            createdFrom: "audit-page",
          },
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to capture report");
      }

      setShareUrl(data.shareUrl || null);
    } catch (err: any) {
      setCaptureError(err?.message || "Failed to capture report");
    } finally {
      setCaptureLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-black font-sans p-8">
      <main className="w-full max-w-3xl bg-white dark:bg-[#0b0b0b] rounded-lg shadow p-6">
        <h1 className="text-2xl font-semibold mb-4">Instant Audit</h1>

        <section className="mb-4">
          <h2 className="font-medium">Inputs</h2>
          {toolBreakdown.length > 0 && (
            <div className="mb-2">
              <p className="text-zinc-600 dark:text-zinc-300">Tools breakdown:</p>
              <ul className="list-inside text-sm text-zinc-600 dark:text-zinc-300">
                {toolBreakdown.map((t, i) => (
                  <li key={i}>
                    {t.name}: ${t.spend.toFixed(2)}/mo
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="text-zinc-600 dark:text-zinc-300">Primary tool: <strong>{detectedTool || '—'}</strong></p>
          <p className="text-zinc-600 dark:text-zinc-300">Use case: <strong>{primaryUseCase || '—'}</strong></p>
          <p className="text-zinc-600 dark:text-zinc-300">Team size: <strong>{teamSize}</strong></p>
          <p className="text-zinc-600 dark:text-zinc-300">Total monthly spend: <strong>${monthlySpend.toFixed(2)}</strong> (per-seat ${perSeat.toFixed(2)})</p>
        </section>

        <section className="mb-6">
          <h2 className="font-medium">Recommendations</h2>


          {/* Per-tool recommendations table */}
          <div className="mb-4">
            <div className="overflow-hidden rounded-md border">
              <table className="w-full text-left">
                <thead className="bg-zinc-50">
                  <tr>
                    <th className="px-4 py-2 text-sm">Tool</th>
                    <th className="px-4 py-2 text-sm">Current spend</th>
                    <th className="px-4 py-2 text-sm">Recommendation</th>
                    <th className="px-4 py-2 text-sm">Monthly savings</th>
                    <th className="px-4 py-2 text-sm">Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {perToolRecommendations.map((r, idx) => (
                    <tr key={idx} className={idx % 2 ? "bg-white" : "bg-zinc-50"}>
                      <td className="px-4 py-3 align-top">
                        <div className="font-semibold">{r.tool}</div>
                        {r.matchName && <div className="text-xs text-zinc-500">Matched: {r.matchName}</div>}
                      </td>
                      <td className="px-4 py-3 align-top">${r.currentTotal.toFixed(2)}/mo</td>
                      <td className="px-4 py-3 align-top">
                        {r.recommendedPlan ? (
                          <div>Switch to <strong>{r.matchName} · {r.recommendedPlan}</strong> — ${r.recommendedPrice}/seat</div>
                        ) : (
                          <div className="text-zinc-600">No catalog alternative</div>
                        )}
                      </td>
                      <td className="px-4 py-3 align-top font-semibold">${r.savings.toFixed(2)}</td>
                      <td className="px-4 py-3 align-top text-sm text-zinc-600">{r.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {downgradeSuggestion && (
            <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/30 rounded border border-blue-200">
              <div className="font-semibold text-blue-800 dark:text-blue-200 mb-2">📉 Downgrade within same tool:</div>
              <div className="text-sm text-blue-700 dark:text-blue-300">
                Downgrade from <strong>{downgradeSuggestion.from}</strong> to <strong>{downgradeSuggestion.to}</strong> plan and save <strong className="text-lg">${downgradeSuggestion.monthlySavings.toFixed(2)}/mo</strong> ({(downgradeSuggestion.monthlySavings * 12).toFixed(2)}/yr).
              </div>
            </div>
          )}

          {(potentialMonthlySavings > 0) && (
            <div className="mt-4 p-4 bg-amber-50 dark:bg-amber-900/30 rounded border-2 border-amber-400">
              <div className="font-bold text-amber-900 dark:text-amber-200 text-lg">🎯 Your potential monthly savings</div>
              <div className="text-3xl font-bold text-amber-700 dark:text-amber-300 mt-2">${potentialMonthlySavings.toFixed(2)}</div>
              <div className="text-sm text-amber-700 dark:text-amber-300 mt-1">${potentialAnnualSavings.toFixed(2)} per year</div>
            </div>
          )}
        </section>

        {/* Prominent Credex CTA when large savings detected */}
        {showConsultationCta && (
          <div className="mb-4 rounded-lg p-5 bg-gradient-to-r from-amber-500 to-orange-500 text-white">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold">Ready to capture savings?</div>
                <div className="text-2xl font-bold">Save ${potentialMonthlySavings.toFixed(2)}/mo — we can help you capture this.</div>
              </div>
              <div className="flex-shrink-0">
                <a href={bookingUrl} className="inline-block bg-white text-amber-700 px-4 py-3 rounded font-semibold">Book a Credex consultation</a>
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <button className="btn-primary" onClick={goToReport}>
            View Shareable Report
          </button>
          <button
            className="btn-outline"
            onClick={() => {
              setCaptureOpen(true);
              setShareUrl(null);
              setCaptureError(null);
            }}
          >
            Capture report
          </button>
          {showConsultationCta && (
            <a href={bookingUrl} className="btn-outline">
              Book a Credex consultation
            </a>
          )}
          <a className="btn-outline" href="/">
            Back
          </a>
        </div>

        {/* If small or no savings, be honest and offer notify signup */}
        {potentialMonthlySavings < 100 && (
          <div className="mt-4 p-4 rounded-md border border-zinc-200 bg-zinc-50 text-zinc-800">
            <div className="font-semibold">You're spending well.</div>
            <div className="text-sm mt-1">We didn't find material savings right now. Sign up and we'll notify you when new optimizations apply to your stack.</div>
              <div className="mt-3 grid gap-2">
                <input
                  placeholder="Company (optional)"
                  className="input"
                  value={notifyCompany}
                  onChange={(e) => setNotifyCompany(e.target.value)}
                />
                <input
                  placeholder="Role (optional)"
                  className="input"
                  value={notifyRole}
                  onChange={(e) => setNotifyRole(e.target.value)}
                />
                <input
                  placeholder="Team size (optional)"
                  className="input"
                  value={notifyTeamSize}
                  onChange={(e) => setNotifyTeamSize(e.target.value)}
                  type="number"
                />
                {/* honeypot field (hidden) */}
                <input
                  placeholder="Leave this field empty"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                />
                <div className="flex gap-2">
                  <input
                    placeholder="Email to notify me"
                    className="input flex-1"
                    value={captureEmail}
                    onChange={(e) => setCaptureEmail(e.target.value)}
                    type="email"
                  />
                  <button
                    className="btn-primary"
                    onClick={async () => {
                      if (!captureEmail) return;
                      const payload = {
                        email: captureEmail,
                        company: notifyCompany || null,
                        role: notifyRole || null,
                        teamSize: Number(notifyTeamSize) || teamSize,
                        potentialMonthlySavings,
                        honeypot,
                      };
                      try {
                        const res = await fetch("/api/leads", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify(payload),
                        });
                        if (!res.ok) {
                          const data = await res.json();
                          throw new Error(data?.error || "Failed to submit");
                        }
                        // show confirmation in capture area
                        setCaptureOpen(true);
                        setShareUrl(null);
                        setCaptureError(null);
                      } catch (err: any) {
                        setCaptureError(err?.message || "Failed to submit lead");
                      }
                    }}
                    disabled={!captureEmail}
                  >
                    Notify me
                  </button>
                </div>
              </div>
          </div>
        )}

        {captureOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#0b0b0b] p-6 shadow-2xl border border-zinc-200 dark:border-zinc-800">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-xl font-semibold">Capture report</h2>
                  <p className="text-sm text-zinc-600 dark:text-zinc-300">Enter an email to generate a public share URL.</p>
                </div>
                <button className="btn-outline" onClick={() => setCaptureOpen(false)}>
                  Close
                </button>
              </div>

              <div className="grid gap-3">
                <input
                  type="email"
                  required
                  placeholder="Email address"
                  value={captureEmail}
                  onChange={(e) => setCaptureEmail(e.target.value)}
                  className="input"
                />
                <button className="btn-primary" onClick={captureReport} disabled={captureLoading || !captureEmail}>
                  {captureLoading ? "Capturing..." : "Generate public link"}
                </button>
                {captureError && <div className="text-sm text-red-600">{captureError}</div>}
                {shareUrl && (
                  <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-900">
                    Public URL ready: <a className="underline font-medium" href={shareUrl}>{shareUrl}</a>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function AuditPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <AuditPageContent />
    </Suspense>
  );
}
