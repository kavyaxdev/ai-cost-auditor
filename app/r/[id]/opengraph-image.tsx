import { ImageResponse } from "next/og";
import { getReportById } from "../../../lib/report-store";

export const runtime = "edge";
export const dynamic = "force-dynamic";

type Props = {
  params: { id: string };
};

function formatCurrency(value: number) {
  return `$${value.toFixed(2)}`;
}

export default async function OpenGraphImage({ params }: Props) {
  const { id } = params;
  const report = await getReportById(id);
  const summary = report?.payload?.summary || {};
  const monthlySavings = Number(summary.potentialMonthlySavings || 0);

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #050816 0%, #0f172a 55%, #111827 100%)",
          color: "white",
          padding: "64px",
          fontFamily: "Inter, Arial, sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ fontSize: 22, letterSpacing: 6, textTransform: "uppercase", color: "#93c5fd" }}>
            Credex AI Cost Audit
          </div>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.05, maxWidth: 1100 }}>
            {report?.payload?.primaryUseCase || "Public AI spend audit"}
          </div>
          <div style={{ fontSize: 28, color: "#cbd5e1", maxWidth: 1100 }}>
            Potential savings: {formatCurrency(monthlySavings)}/month and {formatCurrency(monthlySavings * 12)}/year
          </div>
        </div>

        <div style={{ display: "flex", gap: "24px", fontSize: 24, color: "#e2e8f0" }}>
          <div>Team: {report?.payload?.teamSize || "-"}</div>
          <div>Spend: {formatCurrency(Number(report?.payload?.monthlySpend || 0))}</div>
          <div>Plan: {report?.payload?.plan || "-"}</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
