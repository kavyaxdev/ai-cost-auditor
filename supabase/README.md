# Supabase setup for ai-cost-auditor

1) Create a Supabase project at https://app.supabase.com and note the project URL.

2) Create a service role key (or use the service_role key) from Project Settings → API.
   - Set the following environment variables in your local `.env` or hosting provider:

```
SUPABASE_URL=https://xyzcompany.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJI... (service role key)
ADMIN_BASIC_AUTH_USER=admin
ADMIN_BASIC_AUTH_PASSWORD=choose-a-strong-password
```

3) Create the `submissions` table. Run the SQL in `supabase/schema.sql` in the Supabase SQL editor.

4) The same SQL file also creates the `reports` table used by the public share URL flow.

5) Install the client dependency locally:

```powershell
npm install @supabase/supabase-js
```

6) Run the Next.js dev server:

```powershell
npm run dev
```

Notes
- The server helper `lib/supabase-server.ts` uses the service role key — keep it secret.
- Admin routes under `/admin` are protected with HTTP Basic Auth using `ADMIN_BASIC_AUTH_USER` and `ADMIN_BASIC_AUTH_PASSWORD`.
- The API route `app/api/submissions/route.ts` writes incoming submission payloads into `submissions.payload`.
- The admin UI at `app/admin/submissions/page.tsx` lists recent submissions (server-side rendering).
