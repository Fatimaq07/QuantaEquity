import { createServerFn } from "@tanstack/react-start";

const BASE = "https://api.twelvedata.com";

function key() {
  const k = process.env.TWELVEDATA_API_KEY;
  if (!k) throw new Error("TWELVEDATA_API_KEY missing");
  return k;
}

async function td<T>(path: string, params: Record<string, string | number> = {}): Promise<T> {
  const url = new URL(BASE + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  url.searchParams.set("apikey", key());
  const res = await fetch(url.toString(), { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`TwelveData ${path} ${res.status}`);
  const j = await res.json();
  if (j && j.status === "error") throw new Error(`TwelveData ${path} ${j.message ?? "error"}`);
  return j as T;
}

export type TDQuote = {
  symbol: string;
  name?: string;
  close: string;
  change: string;
  percent_change: string;
  high: string;
  low: string;
  open: string;
  previous_close: string;
  volume?: string;
  fifty_two_week?: { high?: string; low?: string };
  timestamp?: number;
};

type TDSeriesPoint = { datetime: string; open: string; high: string; low: string; close: string; volume?: string };
export type TDSeries = { meta?: { symbol: string }; values?: TDSeriesPoint[]; status?: string };

export const getTDQuote = createServerFn({ method: "GET" })
  .inputValidator((d: { symbol: string }) => d)
  .handler(async ({ data }) => {
    try { return await td<TDQuote>("/quote", { symbol: data.symbol }); }
    catch { return null; }
  });

export const getTDCandles = createServerFn({ method: "GET" })
  .inputValidator((d: { symbol: string; interval: string; outputsize: number }) => d)
  .handler(async ({ data }) => {
    try {
      const s = await td<TDSeries>("/time_series", {
        symbol: data.symbol,
        interval: data.interval,
        outputsize: Math.min(5000, Math.max(10, data.outputsize)),
        order: "ASC",
      });
      if (!s.values || s.values.length === 0) return null;
      return {
        t: s.values.map((v) => Math.floor(new Date(v.datetime.replace(" ", "T") + "Z").getTime() / 1000)),
        o: s.values.map((v) => +v.open),
        h: s.values.map((v) => +v.high),
        l: s.values.map((v) => +v.low),
        c: s.values.map((v) => +v.close),
        v: s.values.map((v) => +(v.volume ?? 0)),
        s: "ok" as const,
      };
    } catch { return null; }
  });
