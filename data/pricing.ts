export type PlanMap = Record<string, number>;

export interface ToolPricing {
  key: string;
  name: string;
  currency: string;
  plans: PlanMap; // planName -> monthly price (USD)
  source?: string; // url where pricing was collected
}

export const pricingCatalog: ToolPricing[] = [
  {
    key: "chatgpt",
    name: "OpenAI — ChatGPT",
    currency: "USD",
    plans: {
      free: 0,
      plus: 20, // ChatGPT Plus
      pro: 20,
      business: 50,
      enterprise: 150,
    },
    source: "https://openai.com/pricing",
  },
  {
    key: "perplexity",
    name: "Perplexity",
    currency: "USD",
    plans: {
      basic: 15,
      pro: 35,
      business: 100,
    },
    // Perplexity's pricing pages use client-side rendering; link to a stable
    // third-party summary so users reliably see plan details when clicked.
    source: "https://panelsai.com/perplexity-ai-pricing",
  },
  {
    key: "cursor",
    name: "Cursor",
    currency: "USD",
    plans: {
      hobby: 0,
      pro: 12,
      business: 50,
    },
    source: "https://www.cursor.so/pricing",
  },
  {
    key: "github-copilot",
    name: "GitHub — Copilot",
    currency: "USD",
    plans: {
      individual: 10,
      business: 19,
      enterprise: 0,
    },
    source: "https://github.com/features/copilot#pricing",
  },
  {
    key: "anthropic",
    name: "Anthropic — Claude",
    currency: "USD",
    plans: {
      free: 0,
      pro: 30,
      max: 200,
      team: 40,
      enterprise: 325,
    },
    source: "https://www.anthropic.com/pricing",
  },
  {
    key: "openai",
    name: "OpenAI — API",
    currency: "USD",
    plans: {
      payg: 0,
      developer: 50,
      business: 200,
    },
    source: "https://openai.com/pricing",
  },
  {
    key: "chatgpt",
    name: "OpenAI — ChatGPT",
    currency: "USD",
    plans: {
      plus: 20,
      team: 30,
      enterprise: 150,
    },
    source: "https://openai.com/chatgpt",
  },
  {
    key: "gemini",
    name: "Google — Gemini",
    currency: "USD",
    plans: {
      pro: 20,
      ultra: 200,
      api: 0,
    },
    source: "https://cloud.google.com/ai/generative-ai/pricing",
  },
  {
    key: "windsurf",
    name: "Windsurf",
    currency: "USD",
    plans: {
      v0: 0,
      pro: 15,
    },
    source: "https://windsurf.ai/pricing",
  },
  {
    key: "cohere",
    name: "Cohere",
    currency: "USD",
    plans: {
      starter: 20,
      pro: 45,
      enterprise: 180,
    },
    source: "https://cohere.ai/pricing",
  },
  {
    key: "bing",
    name: "Microsoft — Bing Chat",
    currency: "USD",
    plans: {
      free: 0,
      premium: 10,
    },
    // Bing Chat (Copilot) pricing is surfaced through Microsoft/Azure pages.
    // Link to Azure OpenAI / Cognitive Services pricing for clearer cost info.
    source: "https://azure.microsoft.com/en-us/pricing/details/cognitive-services/openai-service/",
  },
];
