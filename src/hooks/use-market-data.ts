import { useQuery } from "@tanstack/react-query";
import type { Company } from "@/lib/mock-data";
import { getQuote as fhGetQuote, getMetrics as fhGetMetrics, getCandles as fhGetCandles, type FhQuote, type FhMetric } from "@/lib/finnhub.functions";
import { getYahooQuote, getYahooCandles, type YahooQuote } from "@/lib/yahoo.functions";

const POLL_MS = 5_000;

export type NormalizedQuote = {
  price: number;
  change: number;
  changePct: number;
  high: number;
  low: number;
  open: number;
  prevClose: number;
  yearHigh?: number;
  yearLow?: number;
  ts: number;
  provider: "finnhub" | "yahoo";
};

export type NormalizedCandles = {
  t: number[];
  o: number[];
  h: number[];
  l: number[];
  c: number[];
  v: number[];
};

export type Timeframe = "1D" | "5D" | "1M" | "6M" | "1Y" | "5Y" | "MAX";

const TF_FINNHUB: Record<Timeframe, { resolution: string; days: number }> = {
  "1D": { resolution: "5", days: 1 },
  "5D": { resolution: "15", days: 5 },
  "1M": { resolution: "60", days: 30 },
  "6M": { resolution: "D", days: 180 },
  "1Y": { resolution: "D", days: 365 },
  "5Y": { resolution: "W", days: 365 * 5 },
  MAX: { resolution: "M", days: 365 * 10 },
};

const TF_YAHOO: Record<Timeframe, { interval: string; range: string }> = {
  "1D": { interval: "5m", range: "1d" },
  "5D": { interval: "15m", range: "5d" },
  "1M": { interval: "60m", range: "1mo" },
  "6M": { interval: "1d", range: "6mo" },
  "1Y": { interval: "1d", range: "1y" },
  "5Y": { interval: "1wk", range: "5y" },
  MAX: { interval: "1mo", range: "max" },
};

function normalizeFinnhub(q: FhQuote): NormalizedQuote {
  return {
    price: q.c, change: q.d ?? 0, changePct: q.dp ?? 0,
    high: q.h, low: q.l, open: q.o, prevClose: q.pc,
    ts: q.t * 1000, provider: "finnhub",
  };
}

function normalizeYahoo(q: YahooQuote): NormalizedQuote {
  return {
    price: q.price, change: q.change, changePct: q.changePct,
    high: q.high, low: q.low, open: q.open, prevClose: q.prevClose,
    yearHigh: q.yearHigh, yearLow: q.yearLow,
    ts: q.ts, provider: "yahoo",
  };
}

export function useLiveQuote(company: Company) {
  const symbol = company.liveSymbol ?? null;
  const provider = company.liveProvider ?? "finnhub";
  return useQuery<NormalizedQuote | null>({
    queryKey: ["mkt", "quote", provider, symbol],
    enabled: !!symbol,
    refetchInterval: POLL_MS,
    staleTime: POLL_MS,
    queryFn: async () => {
      if (!symbol) return null;
      if (provider === "yahoo") {
        const q = await getYahooQuote({ data: { symbol } });
        return q ? normalizeYahoo(q) : null;
      }
      const q = await fhGetQuote({ data: { symbol } });
      return q && q.c > 0 ? normalizeFinnhub(q) : null;
    },
  });
}

export function useFhMetrics(company: Company) {
  const symbol = company.liveProvider === "finnhub" ? company.liveSymbol ?? null : null;
  return useQuery<FhMetric | null>({
    queryKey: ["fh", "metric", symbol],
    enabled: !!symbol,
    staleTime: 30 * 60_000,
    queryFn: () => fhGetMetrics({ data: { symbol: symbol! } }),
  });
}

export function useLiveCandles(company: Company, tf: Timeframe) {
  const symbol = company.liveSymbol ?? null;
  const provider = company.liveProvider ?? "finnhub";
  return useQuery<NormalizedCandles | null>({
    queryKey: ["mkt", "candles", provider, symbol, tf],
    enabled: !!symbol,
    staleTime: tf === "1D" || tf === "5D" ? POLL_MS : 10 * 60_000,
    refetchInterval: tf === "1D" || tf === "5D" ? POLL_MS * 3 : false,
    queryFn: async () => {
      if (!symbol) return null;
      if (provider === "yahoo") {
        const cfg = TF_YAHOO[tf];
        return await getYahooCandles({ data: { symbol, interval: cfg.interval, range: cfg.range } });
      }
      const cfg = TF_FINNHUB[tf];
      const c = await fhGetCandles({ data: { symbol, resolution: cfg.resolution, days: cfg.days } });
      return c ? { t: c.t, o: c.o, h: c.h, l: c.l, c: c.c, v: c.v } : null;
    },
  });
}
