PRICING_DATA.md

Snapshot date: 2026-05-08 (prices cited are as published on the vendor pages on this date)

Guidance: each line below quotes the plan name and the price exactly as shown on the vendor's official pricing page (currency is shown as the vendor publishes it). For per-usage/API pricing pages that present usage-based rates or localized displays, the official platform URL is cited — consult the page for region/currency-specific values.

1) Cursor (official pricing)
- Hobby (Free): $0
- Pro: $20 / month
- Pro+: $60 / month
- Ultra: $200 / month
- Teams: $40 / user / month
Source: https://cursor.com/pricing
Retrieved: 2026-05-08

2) GitHub Copilot (official pricing)
- Free: $0
- Pro: $10 / user / month
- Pro+: $39 / user / month
Source: https://github.com/features/copilot (see Plans & Pricing section)
Retrieved: 2026-05-08

3) Claude (Anthropic, consumer plans)
- Free: $0
- Pro: $20 / month (or $17 / month when billed annually as $200 upfront; site shows both) 
- Max: from $100 / month (Max tiers: 5x / 20x more usage — starting price shown on page)
Source: https://claude.com/pricing
Retrieved: 2026-05-08

4) ChatGPT (OpenAI consumer plans)
- Free: localized (example shown on page)
- Go: listed as ₹399 / month (localised price on page)
- Plus: listed as ₹1,999 / month (localised price on page)
- Pro: listed as starting from ₹10,699 / month (localised price on page)
Source: https://chatgpt.com/pricing (OpenAI / ChatGPT official pricing page)
Note: the page displays localized currency by region; use the site to view USD pricing for your account/region.
Retrieved: 2026-05-08

5) Windsurf (official pricing)
- Free: $0
- Pro: $20 / month
- Max: $200 / month
- Teams: $40 / user / month
Source: https://windsurf.com/pricing
Retrieved: 2026-05-08

6) OpenAI (API / platform pricing — usage-based)
- Official platform pricing page (usage/token-based rates and model-specific costs): https://platform.openai.com/pricing
- Note: platform page uses dynamic/localized rendering and lists per-model / per-token prices and detailed tiers; consult the page for exact USD rates and the region you operate in.
Retrieved: 2026-05-08

7) Anthropic / Claude (API / platform pricing)
- Official platform/documentation entry point: https://claude.com/pricing and platform links from that page (consumer and platform directions). For API usage-based pricing see Claude platform/docs links referenced on the pricing page.
Retrieved: 2026-05-08

8) Google Gemini (Generative AI on Google Cloud)
- Official product/pricing starting point: https://cloud.google.com/pricing (see Generative AI / Vertex AI product pages for model- and request-level pricing; Google publishes region and quota specifics on the product pages).
Retrieved: 2026-05-08

9) Perplexity (official site)
- Pricing page: https://www.perplexity.ai/pricing
- Note: Perplexity's site may render pricing client-side; consult the page for up-to-date plan names and USD or local pricing.
Retrieved: 2026-05-08

Notes and next steps
- These entries are literal captures of the vendor-published plan names and prices (or the platform URL for usage-based API pricing) as of 2026-05-08. Where pages display localized currency (for example, OpenAI/ChatGPT showed INR in my fetch), the page should be viewed in your target billing region to get USD values; the cited URL is the authoritative source.
- If you want, I can:
  - (A) Normalize all prices to USD using the vendor's USD display (or a reliable FX source) and add per-plan USD conversions and assumptions; or
  - (B) Pull and freeze per-model per-1k-token API rates (OpenAI/Anthropic/Gemini) into the repo by running a headless renderer to capture dynamic pages; or
  - (C) Update `data/pricing.ts` with these exact published numbers (or the USD-normalized numbers) so the audit calculations use them directly.

If you want normalization to USD or extraction of API per-token rates, tell me which option (A/B/C) you prefer and I'll proceed. Otherwise I'll commit this PRICING_DATA.md to the repo as the authoritative citation file.