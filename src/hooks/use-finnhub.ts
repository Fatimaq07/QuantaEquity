import { useQuery } from "@tanstack/react-query";
import {
  getQuote, getProfile, getMetrics, getCompanyNews, getCandles, getBatchQuotes,
  type FhQuote, type FhProfile, type FhMetric, type FhNewsItem, type FhCandle,
} from "@/lib/finnhub.functions";

// Finnhub free tier covers US equities. NSE/BSE need paid tier.
export function isLiveSupported(exchange: string) {
  return exchange === "NASDAQ" || exchange === "NYSE";
}

const POLL_MS = 5_000;

export function useQuote(symbol: string | null, enabled = true) {
  return useQuery<FhQuote | null>({
    queryKey: ["fh", "quote", symbol],
    queryFn: () => getQuote({ data: { symbol: symbol! } }),
    enabled: !!symbol && enabled,
    refetchInterval: POLL_MS,
    staleTime: POLL_MS,
  });
}

export function useProfile(symbol: string | null, enabled = true) {
  return useQuery<FhProfile | null>({
    queryKey: ["fh", "profile", symbol],
    queryFn: () => getProfile({ data: { symbol: symbol! } }),
    enabled: !!symbol && enabled,
    staleTime: 60 * 60_000,
  });
}

export function useMetrics(symbol: string | null, enabled = true) {
  return useQuery<FhMetric | null>({
    queryKey: ["fh", "metric", symbol],
    queryFn: () => getMetrics({ data: { symbol: symbol! } }),
    enabled: !!symbol && enabled,
    staleTime: 30 * 60_000,
  });
}

export function useCompanyNews(symbol: string | null, enabled = true) {
  return useQuery<FhNewsItem[]>({
    queryKey: ["fh", "news", symbol],
    queryFn: () => getCompanyNews({ data: { symbol: symbol! } }),
    enabled: !!symbol && enabled,
    staleTime: 10 * 60_000,
  });
}

export function useCandles(
  symbol: string | null,
  resolution: string,
  days: number,
  enabled = true,
) {
  return useQuery<FhCandle | null>({
    queryKey: ["fh", "candles", symbol, resolution, days],
    queryFn: () => getCandles({ data: { symbol: symbol!, resolution, days } }),
    enabled: !!symbol && enabled,
    staleTime: resolution === "D" ? 10 * 60_000 : POLL_MS,
    refetchInterval: resolution === "D" ? false : POLL_MS * 3,
  });
}

export function useBatchQuotes(symbols: string[]) {
  return useQuery<Record<string, FhQuote | null>>({
    queryKey: ["fh", "batch", symbols.join(",")],
    queryFn: () => getBatchQuotes({ data: { symbols } }),
    enabled: symbols.length > 0,
    refetchInterval: POLL_MS,
    staleTime: POLL_MS,
  });
}
