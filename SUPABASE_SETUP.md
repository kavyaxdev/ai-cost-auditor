# Supabase schema & deployment

This project uses Supabase Postgres for persistence (`submissions`, `reports`, `leads`, `referrals`). The repo includes `supabase/schema.sql` with the schema. To apply the schema to your Supabase project follow the steps below.

1) Create a Supabase project at https://app.supabase.com and copy the Postgres connection string (or use the Service Role key for server-side operations).

2) Apply the schema using `psql` (recommended):

```powershell
# Windows / PowerShell example
$env:PGCONN = 'postgresql://user:password@db.host:5432/postgres?sslmode=require'
psql $env:PGCONN -f supabase/schema.sql
```

3) Or use the Supabase SQL editor: open your project → SQL Editor → run the contents of `supabase/schema.sql`.

4) Set environment variables for deployment (Vercel/Render/Netlify):

- `SUPABASE_URL` — your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY` — service role key (server-only)
- `NEXT_PUBLIC_SITE_URL` — deployed origin (e.g. https://your-app.vercel.app)

Notes
- Do not commit any secret keys. Use your host's environment variables UI.
- For local testing you can use the `anon` key but some server-only operations (like inserting reports or referrals securely) require the service role key.
