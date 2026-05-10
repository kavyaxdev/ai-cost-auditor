EMAIL_CAPTURE.md

Purpose: Document abuse protection and transactional email behavior for notify-signup / audit capture.

Design decisions

- Backend: Supabase Postgres (existing project). Rationale: Supabase is already integrated in the app (see `lib/supabase-server.ts`) and provides a straightforward server-side Postgres datastore for storing leads, plus easy SQL migration via `supabase/schema.sql`.

- Storage schema: `leads` table added to `supabase/schema.sql` with columns: `id`, `email`, `company`, `role`, `team_size`, `potential_monthly_savings`, `payload`, `ip`, `created_at`.

- Transactional email provider: Resend (optional; requires `RESEND_API_KEY`). Rationale: simple HTTP API, reliable deliverability, and simple JSON payload format. `EMAIL_FROM` env var configures sender address.

- Abuse protection: two layers
  1) Honeypot (client + server): a hidden input named `honeypot` is included in the UI. Legitimate users won't fill it; bots often will. Server rejects submissions with a non-empty honeypot. This is low-effort, zero friction for end-users.
  2) Server-side rate limit via Supabase counts: limit repeated submissions by the same email (>=5 in 1 hour) or same IP (>=25 in 1 hour). Implemented in `app/api/leads/route.ts`. Rationale: robust server-side control that works across clients and avoids rate-limit bypasses that client-only protections can suffer.

- Why not hCaptcha here: hCaptcha/recaptcha adds friction for honest users and requires site keys; for a simple notify-signup flow we prioritize low friction and rely on honeypot + server rate-limits, which block most abuse vectors. If the app later needs stronger protection (bot farms, targeted abuse), we can add hCaptcha or Turnstile.

Operational notes

- Environment variables required:
  - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` — already used by the app.
  - `RESEND_API_KEY` — optional; when present the server will attempt to send a confirmation email via Resend.
  - `EMAIL_FROM` — optional, defaults to `no-reply@ai-cost-auditor.local`.

- To apply DB changes: run the SQL in `supabase/schema.sql` against your Supabase project.

- Email templates: simple confirmation noting that the audit was received and whether Credex will reach out if savings >= $500/month.

- Rate-limit thresholds: conservative defaults (5 per email/hour, 25 per IP/hour). Tune as needed.

If you prefer a stricter protection (hCaptcha/Turnstile) or a different transactional provider (Postmark/SES), I can switch the implementation — tell me which one and I'll update the API route accordingly.