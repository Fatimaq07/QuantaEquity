import { useMemo } from "react";
import type { Company } from "@/lib/mock-data";
import { useLiveQuote, useFhMetrics } from "./use-market-data";

/**
 * Returns a Company-shaped object with live quote + (when available) metrics
 * overlaid. Routes to Finnhub or Twelve Data based on company.liveProvider.
 */
export function useLiveCompany(base: Company) {
  const quote = useLiveQuote(base);
  const metrics = useFhMetrics(base);

  return useMemo(() => {
    const q = quote.data;
    const m = metrics.data?.metric ?? null;
    const isLive = !!q;

    const overlay: Company = isLive
      ? {
          ...base,
          price: q!.price,
          change: q!.change || base.change,
          changePct: q!.changePct || base.changePct,
          dayHigh: q!.high || base.dayHigh,
          dayLow: q!.low || base.dayLow,
          yearHigh: q!.yearHigh ?? numOr(m?.["52WeekHigh"], base.yearHigh),
          yearLow: q!.yearLow ?? numOr(m?.["52WeekLow"], base.yearLow),
          pe: numOr(m?.peNormalizedAnnual ?? m?.peBasicExclExtraTTM, base.pe),
          pb: numOr(m?.pbAnnual ?? m?.pbQuarterly, base.pb),
          divYield: numOr(m?.dividendYieldIndicatedAnnual, base.divYield),
          roe: numOr(m?.roeTTM ?? m?.roeRfy, base.roe),
          roce: numOr(m?.roiTTM, base.roce),
          beta: numOr(m?.beta, base.beta),
          eps: numOr(m?.epsTTM ?? m?.epsBasicExclExtraItemsTTM, base.eps),
          marketCap: numOr(m?.marketCapitalization, base.marketCap),
        }
      : base;

    return {
      company: overlay,
      isLive,
      provider: q?.provider ?? base.liveProvider ?? null,
      isLoading: quote.isLoading || metrics.isLoading,
      updatedAt: q?.ts ? new Date(q.ts) : null,
    };
  }, [base, quote.data, metrics.data, quote.isLoading, metrics.isLoading]);
}

function numOr(v: number | string | null | undefined, fallback: number): number {
  const n = typeof v === "string" ? Number(v) : v;
  return typeof n === "number" && isFinite(n) && n !== 0 ? n : fallback;
}
