ARCHITECTURE.md

Snapshot date: 2026-05-08

Chosen frontend framework

- Primary stack: React + Next.js (App Router) with TypeScript.

Justification (defensible, finance-friendly)

- Performance & SEO (business impact): Next.js provides server-side rendering (SSR) and static rendering paths (SSG/ISR) which reduce Time-to-First-Byte and improve search discoverability. For a product whose public reports must be shared and indexed (viral loop), SSR/OG metadata and pre-rendering materially improve click-through and conversion.

- Operational & developer velocity: Next.js integrates routing, API routes/edge functions, image and OG generation, and a mature deployment story (Vercel, Netlify, Render). That reduces operational complexity vs wiring separate servers for server-rendered pages and APIs.

- Measurable cost/latency savings: Server-rendered initial payloads mean smaller client JS on first paint, which helps attain Lighthouse performance targets (see below). Faster pages -> better engagement and higher referral conversion.

- Edge capabilities: The project already uses Next.js `edge` runtime for OG images; this is a capability not as well-standardized across other frameworks and supports consistent, fast social previews.

Why React + Next.js vs alternatives

- Vue/Nuxt or Svelte/SvelteKit are solid choices, but this repo already targets Next.js and React (lower migration cost). Next.js has stronger out-of-the-box support for SEO, edge functions, and image/OG tooling which are core for viral sharing.

- SolidJS has great perf for heavily interactive apps but smaller ecosystem for SSR/edge tooling and fewer enterprise integrations.

- Conclusion: Next.js (React) balances developer productivity, ecosystem, and the specific product needs (SSR, OG images, shareable URLs, server-backed APIs). It is the defensible choice here.

TypeScript policy

- TypeScript is strongly preferred and used across the repo. Justification:
  - Catch financial-calculation errors early via types.
  - Improve maintainability and code reviews for auditing logic (important when finance people may read/validate the logic).
  - Better DX for refactors and onboarding.
- If any file were written in plain JavaScript, it should be migrated to TypeScript unless there is a short, documented reason (e.g., third-party code copied verbatim with no business logic).

UI libraries and constraints

- Tailwind CSS is in use and acceptable (utility-first, small runtime, good for high Lighthouse scores when used carefully).
- Headless UI / primitives or small component toolkits (shadcn/ui, Radix primitives) are acceptable — they avoid heavy CSS frameworks and produce small bundles.
- We will not use website builders (Wix, Webflow, Framer, Bubble) nor pre-built admin-dashboard templates that obscure logic. All UI is constructed from primitives so audit reasoning and flows remain transparent.

Accessibility, performance, and Lighthouse targets

Targets (for deployed site URL):
- Performance >= 85
- Accessibility >= 90
- Best Practices >= 90

Practices to reach targets (engineering checklist):
- Server-side render or statically render public report pages so initial HTML is meaningful and small.
- Trim client bundle: load non-essential components client-side (dynamic import) and avoid shipping heavy libraries to the public report page.
- Use Tailwind’s JIT and purge unused classes in production to minimize CSS size.
- Optimize images (serve WebP/AVIF via CDN), set proper width/height attributes, and use next/image or fast CDN-backed images.
- Defer or lazy-load third-party scripts; avoid synchronous analytics on the public page.
- Use font-display: swap and preload critical fonts.
- Add efficient caching headers and enable Brotli/Gzip compression on the CDN.
- Run Lighthouse CI during CI and gate PRs with thresholds; iterate on failing audits.

Data, privacy, and public reports

- Public share URLs are unique (implemented). Identifying fields (email, company) are stripped from the public report — only tools, savings, team size, plan, and aggregated numbers are shown.
- All personal data (email/company) is stored server-side in Supabase `leads`/`reports` tables and is never embedded in the public HTML or OG image.
- The repo must not contain secrets. Use environment variables for all secrets (see list below).

Required environment variables (example keys used in repo)

- SUPABASE_URL
- SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_KEY)
- RESEND_API_KEY (optional; for transactional emails)
- EMAIL_FROM (optional)
- ADMIN_BASIC_AUTH_USER
- ADMIN_BASIC_AUTH_PASSWORD
- NEXT_PUBLIC_CREDEX_BOOKING_URL
- NEXT_PUBLIC_SITE_URL

Deployment recommendations

- Preferred platforms: Vercel (native Next support & edge), Netlify, or Render (if you prefer a simple deploy). Use a CDN and enable edge caching for public report pages.
- Enable HTTP/2, compression, and a downstream CDN (Vercel/Netlify handle this by default).
- Add Lighthouse CI in the CI pipeline (GitHub Actions) and fail PRs if scores regress.

Viral loop, referrals, and embed

- Public reports include OG metadata and a generated Open Graph image (edge) to produce clean previews on social platforms.
- Referral codes are generated server-side and attached to the share URL (scaffolded in the repo). The referral redemption logic should be added server-side and tracked in `referrals` table.
- An embeddable widget (`public/embed.js`) is provided for bloggers: it is intentionally tiny, client-side, and only links to the canonical site (no secrets embedded).

Why this is defensible to finance reviewers

- Audit logic runs server-side and stores the canonical data in Postgres (Supabase) so results are reproducible and auditable.
- Pricing data and source citations will be tracked in `PRICING_DATA.md` so each price number is traceable to a vendor URL and a snapshot date.
- TypeScript and small, well-tested functions ensure numeric calculations are type-checked and easier to review.

Notes & next steps

- Add Lighthouse CI to the repo (GitHub Actions) and a nightly job to monitor scores.
- Replace benchmark heuristics with cited industry numbers and document sources in `PRICING_DATA.md`.
- If you prefer a different frontend framework (Vue/Nuxt, SvelteKit), I can provide a migration plan and tradeoffs analysis.