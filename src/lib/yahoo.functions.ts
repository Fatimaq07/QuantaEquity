import { createServerFn } from "@tanstack/react-start";

const BASE = "https://query1.finance.yahoo.com";
const UA = "Mozilla/5.0 (compatible; LovableEquityResearch/1.0)";

type YChart = {
  chart: {
    result?: Array<{
      meta: {
        regularMarketPrice: number;
        chartPreviousClose: number;
        previousClose?: number;
        regularMarketDayHigh?: number;
        regularMarketDayLow?: number;
        regularMarketOpen?: number;
        fiftyTwoWeekHigh?: number;
        fiftyTwoWeekLow?: number;
        regularMarketTime?: number;
        currency?: string;
        exchangeName?: string;
        symbol?: string;
      };
      timestamp?: number[];
      indicators: {
        quote: Array<{
          open?: (number | null)[];
          high?: (number | null)[];
          low?: (number | null)[];
          close?: (number | null)[];
          volume?: (number | null)[];
        }>;
      };
    }>;
    error?: { code: string; description: string } | null;
  };
};

async function yfetch(symbol: string, interval: string, range: string): Promise<YChart | null> {
  const url = `${BASE}/v8/finance/chart/${encodeURIComponent(symbol)}?interval=${interval}&range=${range}&includePrePost=false`;
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
    if (!res.ok) return null;
    return (await res.json()) as YChart;
  } catch {
    return null;
  }
}

export type YahooQuote = {
  price: number;
  open: number;
  high: number;
  low: number;
  prevClose: number;
  change: number;
  changePct: number;
  yearHigh?: number;
  yearLow?: number;
  ts: number;
  currency?: string;
};

export const getYahooQuote = createServerFn({ method: "GET" })
  .inputValidator((d: { symbol: string }) => d)
  .handler(async ({ data }): Promise<YahooQuote | null> => {
    const j = await yfetch(data.symbol, "1m", "1d");
    const r = j?.chart?.result?.[0];
    if (!r) return null;
    const m = r.meta;
    const prev = m.chartPreviousClose ?? m.previousClose ?? m.regularMarketPrice;
    const price = m.regularMarketPrice;
    const change = price - prev;
    return {
      price,
      open: m.regularMarketOpen ?? prev,
      high: m.regularMarketDayHigh ?? price,
      low: m.regularMarketDayLow ?? price,
      prevClose: prev,
      change,
      changePct: prev ? (change / prev) * 100 : 0,
      yearHigh: m.fiftyTwoWeekHigh,
      yearLow: m.fiftyTwoWeekLow,
      ts: (m.regularMarketTime ?? Math.floor(Date.now() / 1000)) * 1000,
      currency: m.currency,
    };
  });

export type YahooCandles = { t: number[]; o: number[]; h: number[]; l: number[]; c: number[]; v: number[] };

export const getYahooCandles = createServerFn({ method: "GET" })
  .inputValidator((d: { symbol: string; interval: string; range: string }) => d)
  .handler(async ({ data }): Promise<YahooCandles | null> => {
    const j = await yfetch(data.symbol, data.interval, data.range);
    const r = j?.chart?.result?.[0];
    if (!r || !r.timestamp || r.timestamp.length === 0) return null;
    const q = r.indicators.quote[0];
    const t: number[] = [], o: number[] = [], h: number[] = [], l: number[] = [], c: number[] = [], v: number[] = [];
    for (let i = 0; i < r.timestamp.length; i++) {
      const oi = q.open?.[i], hi = q.high?.[i], li = q.low?.[i], ci = q.close?.[i];
      if (oi == null || hi == null || li == null || ci == null) continue;
      t.push(r.timestamp[i]); o.push(oi); h.push(hi); l.push(li); c.push(ci); v.push(q.volume?.[i] ?? 0);
    }
    if (t.length === 0) return null;
    return { t, o, h, l, c, v };
  });
