import { createServerFn } from "@tanstack/react-start";

const BASE = "https://finnhub.io/api/v1";

function key() {
  const k = process.env.FINNHUB_API_KEY;
  if (!k) throw new Error("FINNHUB_API_KEY missing");
  return k;
}

async function fh<T>(path: string, params: Record<string, string | number> = {}): Promise<T> {
  const url = new URL(BASE + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  url.searchParams.set("token", key());
  const res = await fetch(url.toString(), { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`Finnhub ${path} ${res.status}`);
  return (await res.json()) as T;
}

export type FhQuote = {
  c: number; // current
  d: number | null; // change
  dp: number | null; // change %
  h: number; l: number; o: number; pc: number; t: number;
};

export type FhProfile = {
  name?: string; ticker?: string; country?: string; currency?: string;
  exchange?: string; ipo?: string; marketCapitalization?: number;
  shareOutstanding?: number; logo?: string; weburl?: string;
  finnhubIndustry?: string; phone?: string;
};

export type FhMetric = {
  metric: Record<string, number | string | null>;
};

export type FhNewsItem = {
  id: number; category: string; datetime: number; headline: string;
  image: string; related: string; source: string; summary: string; url: string;
};

export type FhCandle = {
  c: number[]; h: number[]; l: number[]; o: number[]; t: number[]; v: number[];
  s: "ok" | "no_data";
};

export const getQuote = createServerFn({ method: "GET" })
  .inputValidator((d: { symbol: string }) => d)
  .handler(async ({ data }) => {
    try { return await fh<FhQuote>("/quote", { symbol: data.symbol }); }
    catch { return null; }
  });

export const getProfile = createServerFn({ method: "GET" })
  .inputValidator((d: { symbol: string }) => d)
  .handler(async ({ data }) => {
    try { return await fh<FhProfile>("/stock/profile2", { symbol: data.symbol }); }
    catch { return null; }
  });

export const getMetrics = createServerFn({ method: "GET" })
  .inputValidator((d: { symbol: string }) => d)
  .handler(async ({ data }) => {
    try { return await fh<FhMetric>("/stock/metric", { symbol: data.symbol, metric: "all" }); }
    catch { return null; }
  });

export const getCompanyNews = createServerFn({ method: "GET" })
  .inputValidator((d: { symbol: string }) => d)
  .handler(async ({ data }) => {
    const to = new Date();
    const from = new Date(to.getTime() - 14 * 86400000);
    const fmt = (d: Date) => d.toISOString().slice(0, 10);
    try {
      const items = await fh<FhNewsItem[]>("/company-news", {
        symbol: data.symbol, from: fmt(from), to: fmt(to),
      });
      return items.slice(0, 12);
    } catch { return []; }
  });

export const getCandles = createServerFn({ method: "GET" })
  .inputValidator((d: { symbol: string; resolution: string; days: number }) => d)
  .handler(async ({ data }) => {
    const to = Math.floor(Date.now() / 1000);
    const from = to - data.days * 86400;
    try {
      const candle = await fh<FhCandle>("/stock/candle", {
        symbol: data.symbol, resolution: data.resolution, from, to,
      });
      if (candle.s !== "ok") return null;
      return candle;
    } catch { return null; }
  });

export const getBatchQuotes = createServerFn({ method: "POST" })
  .inputValidator((d: { symbols: string[] }) => d)
  .handler(async ({ data }) => {
    const out: Record<string, FhQuote | null> = {};
    await Promise.all(
      data.symbols.slice(0, 12).map(async (s) => {
        try { out[s] = await fh<FhQuote>("/quote", { symbol: s }); }
        catch { out[s] = null; }
      }),
    );
    return out;
  });
