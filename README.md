<<<<<<< HEAD
# ai-cost-auditor
=======
# AI Cost Auditor

Short summary: landing form → instant audit → public shareable report (print/PDF). This repo contains the app, pricing catalog, and admin tooling. Fill environment variables and run `npm run dev` to start.

Quick start

- Install: `npm ci`
- Dev server: `npm run dev`
- Tests: `npm run test`

Decisions and trade-offs

- Uses a small local pricing catalog (`data/pricing.ts`) rather than live scraping to keep results reproducible.
- Public reports are redacted and intended to be safe for sharing.

Deployed URL: (add your deployment URL here)
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).
>>>>>>> 3a83d47 (Initial commit: AI Cost Auditor app with Supabase, audit engine, and public reports)

AI Cost Auditor is a Next.js app that helps teams estimate AI tooling spend, detect waste, and generate shareable audit reports.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000 in your browser.

## Build

```bash
npm run build
```

## Main flows

- Landing form to enter tool details
- Audit results page with recommendations
- Shareable report page with print/PDF support
