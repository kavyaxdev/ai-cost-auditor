import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getSupabaseAdmin } from "../../../lib/supabase-server";

export async function POST(req: Request) {
  try {
    const supabaseAdmin = getSupabaseAdmin();
    const body = await req.json();
    const id = randomUUID();
    const payload = {
      id,
      email: body.email || null,
      payload: body.payload || body,
      created_at: new Date().toISOString(),
    };

    const { data, error } = await supabaseAdmin.from("reports").insert(payload as any).select().single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // generate a short referral code and store it
    const raw = randomUUID().replace(/-/g, "");
    const code = raw.slice(0, 8);
    await supabaseAdmin.from("referrals").insert({ code, report_id: id } as any);

    return NextResponse.json({
      data,
      shareUrl: `/r/${id}?ref=${code}`,
      referralCode: code,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || String(err) }, { status: 400 });
  }
}
