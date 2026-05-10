"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const hiddenTools = [
    { name: "Cursor", plan: "Hobby", seats: "0", spend: "0" },
    { name: "GitHub Copilot", plan: "Individual", seats: "0", spend: "0" },
    { name: "Claude", plan: "Free", seats: "0", spend: "0" },
    { name: "Anthropic API", plan: "Pro", seats: "0", spend: "0" },
    { name: "OpenAI API", plan: "PayG", seats: "0", spend: "0" },
    { name: "Gemini", plan: "Pro", seats: "0", spend: "0" },
    { name: "Windsurf", plan: "v0", seats: "0", spend: "0" },
  ];

  const [form, setForm] = useState({ teamSize: "0", primaryUseCase: "" });
  const [tool, setTool] = useState({ name: "", spend: "0", plan: "", seats: "0" });

  function setField<K extends keyof typeof form>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function setToolField(key: keyof typeof tool, value: string) {
    setTool((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const primaryTool = {
      name: tool.name.trim(),
      spend: Number(tool.spend) || 0,
      plan: tool.plan.trim(),
      seats: Number(tool.seats) || 0,
    };

    const toolsList = [primaryTool, ...hiddenTools];
    const toolsStr = primaryTool.name ? `${primaryTool.name}|${primaryTool.spend}` : "";
    const totalSpend = toolsList.reduce((sum, item) => sum + (Number(item.spend) || 0), 0);

    try {
      await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          form,
          tool: primaryTool,
          tools: toolsList,
          totalSpend,
          created_at: new Date().toISOString(),
        }),
      });
    } catch (err) {
      // ignore network failures for now — app continues to audit page
      // eslint-disable-next-line no-console
      console.warn("Failed to save submission:", err);
    }

    const params = new URLSearchParams({
      ...form,
      tools: toolsStr,
      monthlySpend: totalSpend.toString(),
    });

    setForm({ teamSize: "0", primaryUseCase: "" });
    setTool({ name: "", spend: "0", plan: "", seats: "0" });

    router.push(`/audit?${params.toString()}`);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-black font-sans">
      <main className="w-full max-w-3xl p-8 bg-white dark:bg-[#0b0b0b] rounded-lg shadow">
        <h1 className="text-2xl font-semibold mb-4">Audit starter</h1>
        <p className="mb-6 text-zinc-600 dark:text-zinc-300">
          Enter one AI tool and we’ll run the audit on the next page. Other tools are stored automatically in the submission record.
        </p>
        <form onSubmit={handleSubmit} className="grid gap-3">
          <div>
            <label className="text-sm font-medium">AI Tool</label>
            <div className="mt-2 grid gap-2">
              <input
                required
                placeholder="Tool name (e.g., ChatGPT)"
                value={tool.name}
                onChange={(e) => setToolField("name", e.target.value)}
                className="input"
              />
              <input
                required
                type="number"
                min="0"
                placeholder="Monthly spend ($)"
                value={tool.spend}
                onChange={(e) => setToolField("spend", e.target.value)}
                className="input"
              />
              <input
                placeholder="Plan"
                value={tool.plan}
                onChange={(e) => setToolField("plan", e.target.value)}
                className="input"
              />
              <input
                type="number"
                min="0"
                placeholder="Seats"
                value={tool.seats}
                onChange={(e) => setToolField("seats", e.target.value)}
                className="input"
              />
            </div>
          </div>
          <input
            required
            type="number"
            min="1"
            placeholder="Team size"
            value={form.teamSize}
            onChange={(e) => setField("teamSize", e.target.value)}
            className="input"
          />
          <input
            required
            placeholder="Primary use case (e.g., summarization, embeddings)"
            value={form.primaryUseCase}
            onChange={(e) => setField("primaryUseCase", e.target.value)}
            className="input"
          />
          <div className="flex gap-2 mt-2">
            <button className="btn-primary" type="submit">
              Tap here for results
            </button>
            <a
              href="/report"
              className="btn-outline"
              onClick={(e) => {
                e.preventDefault();
                router.push(`/report?${new URLSearchParams(form as Record<string, string>).toString()}`);
              }}
            >
              Open Report (demo)
            </a>
          </div>
        </form>
      </main>
    </div>
  );
}
