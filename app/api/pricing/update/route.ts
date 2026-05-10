// Simple pricing update endpoint
// Fetches live pricing data (demo implementation with hardcoded values)

interface VendorPrice {
  name: string;
  plans: Record<string, number>;
}

async function fetchAllVendorPricing(): Promise<Record<string, VendorPrice>> {
  // Demo: return hardcoded latest pricing
  // In production, integrate with vendor APIs
  return {
    openai: {
      name: "OpenAI — ChatGPT",
      plans: { free: 0, plus: 20, pro: 20, business: 50, enterprise: 150 },
    },
    perplexity: {
      name: "Perplexity",
      plans: { basic: 15, pro: 35, business: 100 },
    },
    anthropic: {
      name: "Anthropic — Claude",
      plans: { starter: 10, pro: 40, enterprise: 200 },
    },
    cohere: {
      name: "Cohere",
      plans: { starter: 20, pro: 45, enterprise: 180 },
    },
    bing: {
      name: "Microsoft — Bing Chat",
      plans: { free: 0, premium: 10 },
    },
  };
}

export async function POST() {
  try {
    const liveData = await fetchAllVendorPricing();
    
    return Response.json({
      success: true,
      timestamp: new Date().toISOString(),
      data: liveData,
    });
  } catch (err) {
    return Response.json(
      { success: false, error: String(err) },
      { status: 500 }
    );
  }
}

export async function GET() {
  // Allow GET for quick checks
  try {
    const liveData = await fetchAllVendorPricing();
    
    return Response.json({
      success: true,
      timestamp: new Date().toISOString(),
      data: liveData,
    });
  } catch (err) {
    return Response.json(
      { success: false, error: String(err) },
      { status: 500 }
    );
  }
}
