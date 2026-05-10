import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "../../../lib/supabase-server";

type LeadPayload = {
  email: string;
  company?: string;
  role?: string;
  teamSize?: number;
  potentialMonthlySavings?: number;
  honeypot?: string;
};

export async function POST(req: Request) {
  try {
    const supabaseAdmin = getSupabaseAdmin();
    const body: LeadPayload = await req.json();

    // simple honeypot
    if (body.honeypot && body.honeypot.trim()) {
      return NextResponse.json({ error: "Bot detected" }, { status: 400 });
    }

    const email = (body.email || "").toString().trim().toLowerCase();
    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    // get ip from headers
    const forwarded = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "";
    const ip = forwarded.split(",")[0]?.trim() || "unknown";

    // rate limit: allow max 5 leads per email or per ip in last 1 hour
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();

    const { count: emailCount } = await supabaseAdmin
      .from("leads")
      .select("id", { count: "exact", head: false })
      .eq("email", email)
      .gte("created_at", oneHourAgo);

    const { count: ipCount } = await supabaseAdmin
      .from("leads")
      .select("id", { count: "exact", head: false })
      .eq("ip", ip)
      .gte("created_at", oneHourAgo);

    const emailAttempts = (emailCount as number) || 0;
    const ipAttempts = (ipCount as number) || 0;
    if (emailAttempts >= 5 || ipAttempts >= 25) {
      return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
    }

    // insert lead
    const insert = {
      email,
      company: body.company || null,
      role: body.role || null,
      team_size: body.teamSize || null,
      potential_monthly_savings: body.potentialMonthlySavings || null,
      payload: body,
      ip,
    };

    const { error: insertError } = await supabaseAdmin.from("leads").insert(insert as any);
    if (insertError) {
      // still continue to attempt to send email, but return error
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    // Send transactional email via Resend if configured
    const RESEND_API_KEY = process.env.RESEND_API_KEY || "";
    if (RESEND_API_KEY) {
      const resendBody = {
        from: process.env.EMAIL_FROM || "no-reply@ai-cost-auditor.local",
        to: email,
        subject: `Your AI Spend Audit Results`,
        html: `
          <p>Thanks — we've received your audit request.</p>
          <p>Summary: potential monthly savings: <strong>$${(body.potentialMonthlySavings || 0).toFixed(2)}</strong></p>
          <p>${(body.potentialMonthlySavings || 0) >= 500 ? "A Credex consultant will reach out to help you capture savings." : "We'll notify you when new optimizations apply to your stack."}</p>
        `,
      };

      try {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${RESEND_API_KEY}`,
          },
          body: JSON.stringify(resendBody),
        });
      } catch (err) {
        // ignore email send errors for now
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || String(err) }, { status: 500 });
  }
}
