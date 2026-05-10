# Devlog (7 days)

Day 1:
- Goals: Scaffold Next.js App Router project, wire basic pages (landing, audit, report), add Tailwind and TypeScript settings.
- Work: Initialized repo, configured `next` and `tailwind`, created initial `app/page.tsx`, `app/audit/page.tsx`, and a small pricing catalog (`data/pricing.ts`). Added `lib/supabase-server.ts` stub for later integration.
- Time: 6 hours
- Decisions: Use App Router for routing and server components; keep pricing catalog local for reproducibility.
- Blockers: None significant.

Day 2:
- Goals: Implement audit engine and per-tool recommendation UI; start admin/pricing persistence.
- Work: Built `lib/audit.ts` (matching & recommendation functions), created frontend UI that accepts per-tool spends and team sizes, persisting form state to `localStorage`.
- Time: 7 hours
- Decisions: Compute per-tool recommendations client-side initially for fast feedback; structure results to be easily validated server-side later.
- Blockers: Need authoritative pricing sources; some vendor pages use client-side rendering.

Day 3:
- Goals: Add report creation flow, referral code generation, public report route with redaction, and OG image generation.
- Work: Implemented `app/api/reports/route.ts`, `app/r/[id]/page.tsx`, and `app/r/[id]/opengraph-image.tsx` for dynamic OG. Added referral persistence to `supabase/schema.sql` (local file).
- Time: 8 hours
- Decisions: Redact identifying fields on public reports; include non-identifying benchmarks and citations.
- Blockers: Supabase schema still local — requires applying to a Supabase project to test end-to-end.

Day 4:
- Goals: Lead capture, abuse protection, and optional transactional email path.
- Work: Added `app/api/leads/route.ts` with honeypot, rate-limits, and optional Resend support. Documented approach in `EMAIL_CAPTURE.md`. Built small lead form on the audit/report pages.
- Time: 5.5 hours
- Decisions: Start with honeypot + server-side rate limits (5 per email/hour, 25 per IP/hour) as low-friction protection; leave hCaptcha as optional upgrade.
- Blockers: Resend API key not available in dev env — email send path remains untested locally.

Day 5:
- Goals: Embeddable widget, share/print controls, and admin/basic pricing editor UI.
- Work: Added `public/embed.js` embeddable CTA, created `ShareControls.client.tsx` and `PrintControls.client.tsx`, and scaffolded an admin UI protected by Basic Auth middleware to edit `data/pricing.ts` persisted to `localStorage` for now.
- Time: 6 hours
- Decisions: Embeddable widget should be tiny and resilient; admin UI uses HTTP Basic Auth for MVP simplicity.
- Blockers: Port conflicts on local dev when iterating live — required process cleanup.

Day 6:
- Goals: Testing, CI, and documentation for contest deliverables.
- Work: Added unit tests for `lib/audit.ts` (`tests/audit.test.ts`) using `vitest`, added CI workflow `.github/workflows/ci.yml`, and created README + placeholder deliverable docs (`DEVLOG.md`, `REFLECTION.md`, `TESTS.md`, etc.).
- Time: 7 hours
- Decisions: Keep tests focused on core audit logic; use GitHub Actions for lint + test on push.
- Blockers: Need to run `npm ci` and `npm run test` locally; initial dev server was blocked by an existing Next process (PID killed earlier but another conflict remained).

Day 7:
- Goals: Polish UX text, finalize shareable report behavior, and prepare reflection materials.
- Work: Tuned hero messaging (Credex CTA thresholds), added one-sentence reasoning + vendor citation per tool, refined report redaction rules, and filled out deliverable templates (this DEVLOG + REFLECTION content).
- Time: 4 hours
- Decisions: Honest messaging rules (notify-signup < $100/mo, Credex CTA >= $500/mo) surfaced in UI copy; keep report share links short and include `?ref=` tracking.
- Blockers: None remaining for writing deliverables; deployment & Supabase schema application are next steps.
