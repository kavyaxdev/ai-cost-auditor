import React from "react";
import { getSupabaseAdmin } from "../../../lib/supabase-server";

export default async function SubmissionsPage() {
  let rows: any[] = [];
  try {
    const supabaseAdmin = getSupabaseAdmin();
    const { data, error } = await supabaseAdmin
      .from("submissions")
      .select("id, payload, created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw error;
    rows = data || [];
  } catch (err) {
    // server component: show an error in UI
    return (
      <div className="p-6">
        <h2 className="text-xl font-semibold mb-4">Submissions</h2>
        <div className="text-red-600">Failed to fetch submissions: {(err as any)?.message || String(err)}</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4">Submissions</h2>
      <div className="overflow-auto">
        <table className="w-full table-auto text-left">
          <thead>
            <tr>
              <th className="px-2 py-1">ID</th>
              <th className="px-2 py-1">Created</th>
              <th className="px-2 py-1">Payload (JSON)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="px-2 py-2 align-top text-sm">{r.id}</td>
                <td className="px-2 py-2 align-top text-sm">{new Date(r.created_at).toLocaleString()}</td>
                <td className="px-2 py-2 align-top text-sm">
                  <pre className="whitespace-pre-wrap text-xs">{JSON.stringify(r.payload, null, 2)}</pre>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={3} className="px-2 py-4 text-sm text-zinc-600">No submissions yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
