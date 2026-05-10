import { getSupabaseAdmin } from "./supabase-server";

export interface PublicReportRecord {
  id: string;
  email?: string | null;
  payload: any;
  created_at: string;
}

export async function getReportById(id: string): Promise<PublicReportRecord | null> {
  const supabaseAdmin = getSupabaseAdmin();
  const { data, error } = await supabaseAdmin
    .from("reports")
    .select("id, email, payload, created_at")
    .eq("id", id)
    .single();

  if (error || !data) {
    return null;
  }

  return data as PublicReportRecord;
}
