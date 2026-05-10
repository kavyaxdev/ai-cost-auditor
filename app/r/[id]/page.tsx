import type { Metadata } from "next";
import { notFound } from "next/navigation";
import React from "react";
import { getReportById } from "../../../lib/report-store";
import { getBenchmarkForTeam } from "../../../data/benchmarks";
import nextDynamic from "next/dynamic";

export const dynamic = "force-dynamic";

const ShareControls = nextDynamic(() => import("./ShareControls.client"));
const PrintControls = nextDynamic(() => import("./PrintControls.client"));

type PageProps = {
  params: { id: string };
};

function formatCurrency(value: number) {
  return `$${value.toFixed(2)}`;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = params;
  const report = await getReportById(id);

  if (!report) {
    return {
      title: "Report not found | AI Cost Auditor",
    };
  }

  const summary = report.payload?.summary;
  const monthlySavings = Number(summary?.potentialMonthlySavings || 0);

  return {
    title: `AI Cost Audit for ${report.payload?.primaryUseCase || "your team"}`,
    description: monthlySavings > 0
      ? `Potential savings of ${formatCurrency(monthlySavings)}/month and ${formatCurrency(monthlySavings * 12)}/year.`
      : "Public AI cost audit report.",
    openGraph: {
      title: `AI Cost Audit for ${report.payload?.primaryUseCase || "your team"}`,
      description: monthlySavings > 0
        ? `Potential savings of ${formatCurrency(monthlySavings)}/month and ${formatCurrency(monthlySavings * 12)}/year.`
        : "Public AI cost audit report.",
      type: "article",
      url: `/r/${id}`,
      images: [`/r/${id}/opengraph-image`],
    },
    twitter: {
      card: "summary_large_image",
      title: `AI Cost Audit for ${report.payload?.primaryUseCase || "your team"}`,
      description: monthlySavings > 0
        ? `Potential savings of ${formatCurrency(monthlySavings)}/month and ${formatCurrency(monthlySavings * 12)}/year.`
        : "Public AI cost audit report.",
      images: [`/r/${id}/opengraph-image`],
    },
  };
}

export default async function PublicReportPage({ params }: PageProps) {
  const { id } = params;
  const report = await getReportById(id);

  if (!report) {
    notFound();
  }

  const payload = report.payload || {};
  const summary = payload.summary || {};
  const topAlternatives = Array.isArray(summary.topAlternatives) ? summary.topAlternatives : [];
  const consultationUrl =
    process.env.NEXT_PUBLIC_CREDEX_BOOKING_URL ||
    "mailto:hello@credex.ai?subject=Credex%20consultation%20request";
  const shouldShowConsultation = Number(summary.potentialMonthlySavings || 0) >= 500;
  const siteBase = process.env.NEXT_PUBLIC_SITE_URL || "";
  const publicUrl = `${siteBase}/r/${id}`;
  const teamSize = Number(payload.teamSize || 1);
  const perDev = teamSize ? Number(payload.monthlySpend || 0) / teamSize : 0;
  const benchmark = getBenchmarkForTeam(teamSize);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black p-6 md:p-10 font-sans">
      <main className="mx-auto w-full max-w-5xl rounded-3xl bg-white dark:bg-[#0b0b0b] shadow-xl border border-zinc-200 dark:border-zinc-800 p-6 md:p-8 print:shadow-none">
        <header className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between mb-8">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">Credex AI Cost Audit</p>
            <h1 className="text-3xl md:text-4xl font-bold mt-2">Public report</h1>
            <p className="text-zinc-600 dark:text-zinc-300 mt-2 max-w-2xl">
              Shared report for {payload.primaryUseCase || "a team"}. Captured on {new Date(report.created_at).toLocaleString()}.
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 p-4 text-sm min-w-64">
            <div className="text-zinc-500 dark:text-zinc-400">Potential savings</div>
            <div className="text-3xl font-bold mt-1">{formatCurrency(Number(summary.potentialMonthlySavings || 0))}/mo</div>
            <div className="text-zinc-600 dark:text-zinc-300">{formatCurrency(Number(summary.potentialAnnualSavings || 0))}/yr</div>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-4 mb-8">
          <StatCard label="Team size" value={String(payload.teamSize || "-")} />
          <StatCard label="Monthly spend" value={formatCurrency(Number(payload.monthlySpend || 0))} />
          <StatCard label="Primary use case" value={String(payload.primaryUseCase || "-")} />
          <StatCard label="Plan" value={String(payload.plan || "-")} />
        </section>

        <section className="mb-8">
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm text-zinc-500">Benchmark</div>
              <div className="text-lg font-semibold">Your AI spend per developer: {formatCurrency(perDev)}</div>
              <div className="text-sm text-zinc-600">Companies your size average: {formatCurrency(benchmark.avgPerDev)}</div>
            </div>
            <div>
              {perDev > benchmark.avgPerDev ? (
                <div className="text-sm text-amber-700">Above average — explore savings</div>
              ) : (
                <div className="text-sm text-green-700">At or below average</div>
              )}
            </div>
          </div>
        </section>

        <section className="mb-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5">
            <h2 className="text-lg font-semibold mb-3">What to change</h2>
            {summary.downgradeSuggestion ? (
              <p className="text-zinc-700 dark:text-zinc-300">
                Downgrade from <strong>{summary.downgradeSuggestion.from}</strong> to <strong>{summary.downgradeSuggestion.to}</strong> and save {formatCurrency(Number(summary.downgradeSuggestion.monthlySavings || 0))}/mo.
              </p>
            ) : (
              <p className="text-zinc-700 dark:text-zinc-300">No clear same-tool downgrade was detected from this snapshot.</p>
            )}
          </div>
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5">
            <h2 className="text-lg font-semibold mb-3">Alternative tools</h2>
            {topAlternatives.length > 0 ? (
              <ul className="space-y-3 text-zinc-700 dark:text-zinc-300">
                {topAlternatives.slice(0, 3).map((alt: any) => (
                  <li key={alt.key} className="flex items-start justify-between gap-3">
                    <span>{alt.name} — {alt.planName}</span>
                    <span className="font-medium">Save {formatCurrency(Number(alt.totalMonthlySavings || 0))}/mo</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-zinc-700 dark:text-zinc-300">No cheaper alternative found in the current catalog snapshot.</p>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 mb-8">
          <h2 className="text-lg font-semibold mb-3">Captured inputs (identifying details removed)</h2>
          <dl className="grid gap-3 md:grid-cols-2 text-sm">
            <Row label="Tools" value={(payload.tools || []).map((t: any) => `${t.name} (${formatCurrency(Number(t.spend || 0))}/mo)`).join(", ") || "-"} />
            <Row label="Team size" value={String(payload.teamSize || "-")} />
            <Row label="Primary use case" value={String(payload.primaryUseCase || "-")} />
            <Row label="Plan" value={String(payload.plan || "-")} />
          </dl>
        </section>

        <section className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5">
          <div>
            <h2 className="text-lg font-semibold">Need help executing the savings?</h2>
            <p className="text-zinc-600 dark:text-zinc-300">If the savings are large enough, Credex can help you trim spend and set the right plan mix.</p>
          </div>
          {shouldShowConsultation ? (
            <a href={consultationUrl} className="btn-primary text-center">
              Book a Credex consultation
            </a>
          ) : (
            <span className="text-sm text-zinc-500 dark:text-zinc-400">Consultation is shown for higher-savings cases.</span>
          )}
          <div className="mt-3 md:mt-0 flex items-center gap-3">
            <ShareControls url={publicUrl} title={`AI Cost Audit: ${payload.primaryUseCase || "your team"}`} summary={`Potential savings ${formatCurrency(Number(summary.potentialMonthlySavings || 0))}/mo`} />
            <PrintControls />
          </div>
        </section>
      </main>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 bg-zinc-50 dark:bg-zinc-900">
      <div className="text-xs uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">{label}</div>
      <div className="mt-2 text-lg font-semibold break-words">{value}</div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-3">
      <dt className="text-zinc-500 dark:text-zinc-400 text-xs uppercase tracking-[0.18em]">{label}</dt>
      <dd className="mt-1 text-zinc-800 dark:text-zinc-100 break-words">{value}</dd>
    </div>
  );
}
