// Comprehensive mock financial data for the dashboard.
// Multiple companies across NSE/BSE and US markets.

export type Rating = "Buy" | "Hold" | "Sell" | "Strong Buy" | "Strong Sell";

export type Company = {
  symbol: string;
  name: string;
  exchange: "NSE" | "BSE" | "NASDAQ" | "NYSE";
  currency: "INR" | "USD";
  logo: string; // emoji placeholder
  sector: string;
  industry: string;
  marketCap: number; // in billions of local currency
  price: number;
  change: number;
  changePct: number;
  dayHigh: number;
  dayLow: number;
  yearHigh: number;
  yearLow: number;
  pe: number;
  pb: number;
  divYield: number;
  roe: number;
  roce: number;
  beta: number;
  eps: number;
  volume: number;
  about: string;
  /** Provider-specific symbol for live data. */
  liveSymbol?: string;
  /** Which data provider to query for this symbol. */
  liveProvider?: "finnhub" | "yahoo";
};

/** Global indices/ETFs for the ticker bar. Mapped to free-tier Finnhub symbols (ETFs as index proxies). */
export const tickerLiveMap: { symbol: string; live: string }[] = [
  { symbol: "SPX", live: "SPY" },
  { symbol: "NASDAQ", live: "QQQ" },
  { symbol: "DOW", live: "DIA" } as never,
  { symbol: "RUSSELL", live: "IWM" } as never,
  { symbol: "GOLD", live: "GLD" },
  { symbol: "SILVER", live: "SLV" },
  { symbol: "CRUDE", live: "USO" } as never,
  { symbol: "NIFTY", live: "INDA" }, // India ETF proxy
];

export const companies: Company[] = [
  {
    symbol: "TCS", name: "Tata Consultancy Services", exchange: "NSE", currency: "INR", logo: "🟦",
    sector: "Information Technology", industry: "IT Services & Consulting",
    marketCap: 14820, price: 4096.55, change: 38.4, changePct: 0.95,
    dayHigh: 4112.0, dayLow: 4051.2, yearHigh: 4592.25, yearLow: 3056.05,
    pe: 31.4, pb: 14.2, divYield: 1.18, roe: 51.5, roce: 64.2, beta: 0.72, eps: 130.42, volume: 1820000,
    about: "TCS is India's largest IT services exporter, providing consulting, technology and digital transformation services across BFSI, retail, healthcare and manufacturing verticals globally.",
    liveSymbol: "TCS.NS", liveProvider: "yahoo",
  },
  {
    symbol: "RELIANCE", name: "Reliance Industries", exchange: "NSE", currency: "INR", logo: "🟥",
    sector: "Energy", industry: "Oil to Chemicals, Retail, Telecom",
    marketCap: 19840, price: 2934.10, change: -22.85, changePct: -0.77,
    dayHigh: 2965.0, dayLow: 2918.4, yearHigh: 3217.9, yearLow: 2220.3,
    pe: 27.2, pb: 2.4, divYield: 0.35, roe: 9.1, roce: 11.4, beta: 1.05, eps: 107.85, volume: 6240000,
    about: "Reliance Industries operates across oil-to-chemicals, retail, digital services (Jio), and new energy. India's largest private sector conglomerate by market capitalization.",
    liveSymbol: "RELIANCE.NS", liveProvider: "yahoo",
  },
  {
    symbol: "INFY", name: "Infosys", exchange: "NSE", currency: "INR", logo: "🟪",
    sector: "Information Technology", industry: "IT Services & Consulting",
    marketCap: 7420, price: 1782.40, change: 14.2, changePct: 0.80,
    dayHigh: 1795.0, dayLow: 1768.1, yearHigh: 1953.9, yearLow: 1351.65,
    pe: 27.8, pb: 8.6, divYield: 2.45, roe: 31.2, roce: 39.8, beta: 0.85, eps: 64.1, volume: 3120000,
    about: "Infosys is a global leader in next-generation digital services and consulting, helping enterprises in 56+ countries navigate their digital transformation.",
    liveSymbol: "INFY.NS", liveProvider: "yahoo",
  },
  {
    symbol: "AAPL", name: "Apple Inc.", exchange: "NASDAQ", currency: "USD", logo: "🍎",
    sector: "Technology", industry: "Consumer Electronics",
    marketCap: 3450, price: 226.78, change: 1.42, changePct: 0.63,
    dayHigh: 227.95, dayLow: 224.88, yearHigh: 237.49, yearLow: 164.08,
    pe: 34.6, pb: 52.4, divYield: 0.44, roe: 156.0, roce: 58.4, beta: 1.24, eps: 6.55, volume: 48200000,
    about: "Apple designs, manufactures and markets smartphones, personal computers, tablets, wearables and accessories worldwide, and provides a wide range of services.",
    liveSymbol: "AAPL", liveProvider: "finnhub",
  },
  {
    symbol: "MSFT", name: "Microsoft Corporation", exchange: "NASDAQ", currency: "USD", logo: "🟦",
    sector: "Technology", industry: "Software - Infrastructure",
    marketCap: 3120, price: 419.85, change: 3.78, changePct: 0.91,
    dayHigh: 421.55, dayLow: 416.10, yearHigh: 468.35, yearLow: 309.45,
    pe: 36.2, pb: 11.8, divYield: 0.71, roe: 36.4, roce: 28.1, beta: 0.93, eps: 11.60, volume: 21400000,
    about: "Microsoft develops, licenses, and supports a broad range of software products, services and devices, leading in cloud (Azure), productivity (M365) and AI infrastructure.",
    liveSymbol: "MSFT", liveProvider: "finnhub",
  },
];

export const symbolIndex = Object.fromEntries(companies.map((c) => [c.symbol, c]));

// --- Chart data generator (deterministic per symbol) ---
function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}

export type PricePoint = { t: string; price: number; volume: number };

export function generatePriceSeries(symbol: string, days: number, basePrice: number): PricePoint[] {
  const rng = seeded(symbol.charCodeAt(0) * 137 + days);
  const out: PricePoint[] = [];
  let price = basePrice * (0.85 + rng() * 0.05);
  const now = Date.now();
  for (let i = days; i >= 0; i--) {
    const drift = (rng() - 0.48) * (basePrice * 0.018);
    price = Math.max(basePrice * 0.6, price + drift);
    const t = new Date(now - i * 86400000).toISOString().slice(0, 10);
    out.push({ t, price: +price.toFixed(2), volume: Math.round(500000 + rng() * 4000000) });
  }
  // ensure last point ≈ current price
  if (out.length) out[out.length - 1].price = basePrice;
  return out;
}

export const rangeOptions = [
  { id: "1D", days: 1 },
  { id: "5D", days: 5 },
  { id: "1M", days: 30 },
  { id: "6M", days: 180 },
  { id: "1Y", days: 365 },
  { id: "5Y", days: 365 * 5 },
  { id: "MAX", days: 365 * 10 },
] as const;

// --- Financial highlights per company ---
export type Financials = {
  revenue: number; ebitda: number; pat: number; eps: number;
  cashFlow: number; debt: number; netWorth: number;
  ebitdaMargin: number; patMargin: number; revenueGrowth: number; patGrowth: number;
};

export function getFinancials(c: Company): Financials {
  const k = c.marketCap;
  return {
    revenue: +(k * 0.42).toFixed(0),
    ebitda: +(k * 0.11).toFixed(0),
    pat: +(k * 0.075).toFixed(0),
    eps: c.eps,
    cashFlow: +(k * 0.085).toFixed(0),
    debt: +(k * 0.06).toFixed(0),
    netWorth: +(k * 0.31).toFixed(0),
    ebitdaMargin: 25 + (c.symbol.length * 1.4),
    patMargin: 16 + (c.symbol.length * 0.9),
    revenueGrowth: 8 + (c.symbol.charCodeAt(0) % 12),
    patGrowth: 10 + (c.symbol.charCodeAt(1) % 14),
  };
}

export function getQuarterly(c: Company) {
  const fin = getFinancials(c);
  const rng = seeded(c.symbol.charCodeAt(0) + 7);
  return ["Q1 FY24", "Q2 FY24", "Q3 FY24", "Q4 FY24", "Q1 FY25", "Q2 FY25"].map((q, i) => ({
    q,
    revenue: +((fin.revenue / 4) * (0.85 + i * 0.05 + rng() * 0.05)).toFixed(1),
    pat: +((fin.pat / 4) * (0.82 + i * 0.06 + rng() * 0.05)).toFixed(1),
    margin: +(fin.patMargin + (i - 2.5) + rng() * 1.5).toFixed(1),
  }));
}

export function getYearly(c: Company) {
  const fin = getFinancials(c);
  return ["FY20", "FY21", "FY22", "FY23", "FY24"].map((y, i) => ({
    y,
    revenue: +(fin.revenue * (0.65 + i * 0.09)).toFixed(0),
    pat: +(fin.pat * (0.55 + i * 0.11)).toFixed(0),
    ebitda: +(fin.ebitda * (0.6 + i * 0.1)).toFixed(0),
    cashFlow: +(fin.cashFlow * (0.6 + i * 0.1)).toFixed(0),
    debt: +(fin.debt * (1.15 - i * 0.05)).toFixed(0),
  }));
}

export const shareholdingPattern = (c: Company) => {
  const isIndian = c.exchange === "NSE" || c.exchange === "BSE";
  return isIndian
    ? [
        { name: "Promoters", value: 72.4 },
        { name: "FIIs", value: 12.8 },
        { name: "DIIs", value: 8.6 },
        { name: "Retail", value: 6.2 },
      ]
    : [
        { name: "Institutions", value: 61.5 },
        { name: "Insiders", value: 0.07 },
        { name: "Retail & Other", value: 38.4 },
      ];
};

export const orderBook = (c: Company) => ({
  total: c.marketCap * 0.18,
  items: [
    { type: "Government Projects", value: c.marketCap * 0.06, completion: 64 },
    { type: "Private Projects", value: c.marketCap * 0.05, completion: 48 },
    { type: "Export Orders", value: c.marketCap * 0.04, completion: 72 },
    { type: "Future Contracts", value: c.marketCap * 0.03, completion: 22 },
  ],
});

export const swot = (c: Company) => ({
  strengths: [
    "Industry-leading operating margins",
    "Strong free cash flow generation",
    "Best-in-class management & governance",
    "Robust client diversification",
  ],
  weaknesses: [
    "Concentration in mature markets",
    "Currency translation exposure",
    "Talent cost inflation",
  ],
  opportunities: [
    "AI/Gen-AI driven deal pipeline",
    "Cloud & cybersecurity expansion",
    `Emerging demand in ${c.sector}`,
    "Strategic M&A optionality",
  ],
  threats: [
    "Geopolitical & regulatory headwinds",
    "Margin pressure from competition",
    "Macro slowdown in key geographies",
  ],
});

export type Risk = { name: string; score: number; note: string };

export const risks = (c: Company): Risk[] => [
  { name: "Debt Risk", score: Math.min(95, 25 + c.symbol.length * 4), note: "Net debt/equity within prudent range." },
  { name: "Cash Flow Risk", score: 20 + (c.symbol.charCodeAt(0) % 25), note: "Consistent positive operating cash flows." },
  { name: "Promoter Risk", score: c.exchange === "NSE" ? 30 : 15, note: "Stable promoter / institutional holding." },
  { name: "Valuation Risk", score: Math.min(90, c.pe * 1.8), note: "Trading above historical P/E mean." },
  { name: "Market Risk", score: 35 + Math.round(c.beta * 25), note: "Sensitive to broader index volatility." },
  { name: "Competition Risk", score: 40 + (c.symbol.length * 3), note: "Faces strong global / domestic peers." },
];

export const valuation = (c: Company) => {
  const intrinsic = +(c.price * (1.08 + (c.symbol.charCodeAt(0) % 5) * 0.02)).toFixed(2);
  const fair = +(c.price * (1.02 + (c.symbol.charCodeAt(0) % 3) * 0.015)).toFixed(2);
  const upside = +(((intrinsic - c.price) / c.price) * 100).toFixed(2);
  return {
    intrinsic, fair, current: c.price, upside,
    marginOfSafety: +((upside / 2)).toFixed(2),
  };
};

export type NewsItem = { id: string; headline: string; source: string; time: string; sentiment: "pos" | "neg" | "neu" };

export const news = (c: Company): NewsItem[] => [
  { id: "1", headline: `${c.name} reports strong quarterly performance, beats street estimates`, source: "Bloomberg", time: "2h ago", sentiment: "pos" },
  { id: "2", headline: `Analysts raise target price on ${c.symbol} citing margin expansion`, source: "Reuters", time: "5h ago", sentiment: "pos" },
  { id: "3", headline: `${c.sector} sector faces near-term headwinds, broader index slips`, source: "CNBC", time: "9h ago", sentiment: "neg" },
  { id: "4", headline: `${c.name} announces strategic partnership to expand AI offerings`, source: "MoneyControl", time: "1d ago", sentiment: "pos" },
  { id: "5", headline: `Regulatory probe over compliance: ${c.symbol} clarifies position`, source: "Economic Times", time: "1d ago", sentiment: "neu" },
  { id: "6", headline: `Foreign brokerages mixed on ${c.symbol} after management commentary`, source: "Mint", time: "2d ago", sentiment: "neu" },
];

export const aiInsights = (c: Company) => {
  const v = valuation(c);
  const rating: Rating =
    v.upside > 18 ? "Strong Buy" : v.upside > 6 ? "Buy" : v.upside > -6 ? "Hold" : v.upside > -18 ? "Sell" : "Strong Sell";
  const confidence = Math.min(96, 62 + Math.abs(v.upside));
  return {
    summary: `${c.name} is a ${c.sector.toLowerCase()} leader operating in ${c.industry.toLowerCase()}. The company maintains industry-leading margins with healthy capital efficiency (ROE ${c.roe}%, ROCE ${c.roce}%). Near-term catalysts include digital transformation deals, operational leverage and disciplined capital allocation.`,
    strengths: ["Premium brand & pricing power", "Asset-light, cash-rich balance sheet", "Strong execution track record"],
    weaknesses: ["Exposure to cyclical demand", "Wage inflation pressure"],
    growthDrivers: ["AI/Gen-AI led deal pipeline", "Premiumization in key segments", "Cross-sell across enterprise stack"],
    opportunities: ["International expansion", "M&A in adjacent capabilities", "Recurring services revenue mix"],
    industry: `${c.industry} continues to benefit from secular digitization spend, though near-term budgets remain cautious in select verticals.`,
    moat: "Scale, brand and entrenched enterprise relationships create high switching costs.",
    management: "Tenured leadership with consistent capital return policy and conservative guidance.",
    financialHealth: "Net cash balance sheet, ROCE > cost of capital across cycles.",
    risks: ["Demand slowdown in key geographies", "Currency volatility", "Talent attrition", "Regulatory shifts"],
    rating,
    confidence: Math.round(confidence),
    targetPrice: v.intrinsic,
  };
};

export const peers = (c: Company): Company[] => {
  const sameSector = companies.filter((p) => p.sector === c.sector && p.symbol !== c.symbol);
  const fallback = companies.filter((p) => p.symbol !== c.symbol).slice(0, 3);
  return (sameSector.length ? sameSector : fallback).slice(0, 3);
};

// --- Live market tickers (global) ---
export type MarketTick = { symbol: string; label: string; value: number; change: number; pct: number; currency?: string };

export const marketTickers: MarketTick[] = [
  { symbol: "NIFTY", label: "Nifty 50", value: 24378.15, change: 142.6, pct: 0.59 },
  { symbol: "SENSEX", label: "Sensex", value: 80112.41, change: 482.3, pct: 0.61 },
  { symbol: "BANKNIFTY", label: "Bank Nifty", value: 52488.7, change: -125.9, pct: -0.24 },
  { symbol: "INDIAVIX", label: "India VIX", value: 13.42, change: -0.31, pct: -2.26 },
  { symbol: "GOLD", label: "Gold (₹/10g)", value: 75812, change: 215, pct: 0.28 },
  { symbol: "SILVER", label: "Silver (₹/kg)", value: 91240, change: -310, pct: -0.34 },
  { symbol: "USDINR", label: "USD/INR", value: 83.92, change: 0.08, pct: 0.10 },
  { symbol: "CRUDE", label: "Crude ($/bbl)", value: 78.45, change: -0.62, pct: -0.78 },
  { symbol: "SPX", label: "S&P 500", value: 5634.78, change: 24.1, pct: 0.43 },
  { symbol: "NASDAQ", label: "Nasdaq", value: 18540.12, change: 96.3, pct: 0.52 },
];

export const formatMoney = (n: number, currency: "INR" | "USD" = "INR") => {
  if (currency === "INR") {
    if (n >= 100000) return `₹${(n / 100000).toFixed(2)} L Cr`;
    if (n >= 1000) return `₹${(n / 1000).toFixed(2)} K Cr`;
    return `₹${n.toFixed(2)} Cr`;
  }
  if (n >= 1000) return `$${(n / 1000).toFixed(2)}T`;
  if (n >= 1) return `$${n.toFixed(2)}B`;
  return `$${(n * 1000).toFixed(2)}M`;
};

export const formatPrice = (n: number, currency: "INR" | "USD" = "INR") =>
  `${currency === "INR" ? "₹" : "$"}${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const formatNum = (n: number) =>
  n.toLocaleString(undefined, { maximumFractionDigits: 2 });
