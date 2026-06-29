import { motion } from "framer-motion";
import { toast } from "sonner";
import { ShieldCheck, AlertTriangle, Sparkles, Skull, Briefcase, FileText, Newspaper, Globe, GitCompareArrows, Download, FileSpreadsheet, Printer, Share2, Gauge } from "lucide-react";
import { swot, risks, valuation, orderBook, news as mockNews, peers, marketTickers, tickerLiveMap, type Company, formatPrice, formatMoney, formatNum } from "@/lib/mock-data";
import { useCompanyNews, useBatchQuotes } from "@/hooks/use-finnhub";
import type { FhNewsItem } from "@/lib/finnhub.functions";
import { GlassCard, RiskMeter, Pill, AnimatedNumber } from "./primitives";

/* SWOT */
export function SwotPanel({ company }: { company: Company }) {
  const s = swot(company);
  const blocks = [
    { key: "Strengths", items: s.strengths, icon: <ShieldCheck className="h-4 w-4" />, tone: "bull" as const },
    { key: "Weaknesses", items: s.weaknesses, icon: <AlertTriangle className="h-4 w-4" />, tone: "bear" as const },
    { key: "Opportunities", items: s.opportunities, icon: <Sparkles className="h-4 w-4" />, tone: "info" as const },
    { key: "Threats", items: s.threats, icon: <Skull className="h-4 w-4" />, tone: "warn" as const },
  ];
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {blocks.map((b, i) => {
        const colorMap = {
          bull: "from-[var(--bull)]/20 to-transparent border-[var(--bull)]/30 text-[var(--bull)]",
          bear: "from-[var(--bear)]/20 to-transparent border-[var(--bear)]/30 text-[var(--bear)]",
          info: "from-[var(--info)]/20 to-transparent border-[var(--info)]/30 text-[var(--info)]",
          warn: "from-[var(--warn)]/20 to-transparent border-[var(--warn)]/30 text-[var(--warn)]",
        };
        return (
          <GlassCard key={b.key} delay={i * 0.05} className={`relative p-5 overflow-hidden`}>
            <div className={`absolute -top-12 -right-12 h-32 w-32 rounded-full bg-gradient-to-br ${colorMap[b.tone]} blur-2xl opacity-50 pointer-events-none`} />
            <div className="relative">
              <div className={`inline-flex items-center gap-2 ${colorMap[b.tone].split(" ").pop()} font-mono text-[11px] uppercase tracking-wider`}>
                {b.icon} {b.key}
              </div>
              <ul className="mt-3 space-y-2">
                {b.items.map((it, idx) => (
                  <li key={idx} className="text-sm text-foreground/85 flex gap-2">
                    <span className="mt-1.5 h-1 w-1 rounded-full bg-current shrink-0 opacity-60" />
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          </GlassCard>
        );
      })}
    </div>
  );
}

/* Risks */
export function RiskAnalysis({ company }: { company: Company }) {
  const r = risks(company);
  return (
    <GlassCard className="p-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
        {r.map((risk, i) => (
          <motion.div
            key={risk.name}
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
          >
            <div className="flex items-center justify-between text-sm mb-1.5">
              <span className="font-medium text-foreground">{risk.name}</span>
              <span className="text-xs text-muted-foreground">{risk.note}</span>
            </div>
            <RiskMeter score={risk.score} />
          </motion.div>
        ))}
      </div>
    </GlassCard>
  );
}

/* Valuation gauge */
export function ValuationPanel({ company }: { company: Company }) {
  const v = valuation(company);
  const items = [
    { l: "Current Price", v: v.current, hl: false },
    { l: "Fair Value", v: v.fair, hl: false },
    { l: "Intrinsic Value", v: v.intrinsic, hl: true },
  ];
  const max = Math.max(...items.map((i) => i.v)) * 1.05;

  return (
    <GlassCard className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <div className="text-xs uppercase tracking-wider text-primary font-mono inline-flex items-center gap-1.5 mb-3">
            <Gauge className="h-3.5 w-3.5" /> Valuation Ladder
          </div>
          <div className="space-y-3">
            {items.map((it) => (
              <div key={it.l}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-muted-foreground">{it.l}</span>
                  <span className={`font-mono tabular ${it.hl ? "text-[var(--bull)] font-semibold" : "text-foreground"}`}>
                    {formatPrice(it.v, company.currency)}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${(it.v / max) * 100}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                    className={`h-full rounded-full ${it.hl ? "gradient-bull" : "gradient-primary"}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-secondary/40 p-5 grid place-items-center text-center">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono">Upside Potential</div>
            <div className={`font-display text-5xl font-bold mt-1 ${v.upside >= 0 ? "text-[var(--bull)]" : "text-[var(--bear)]"}`}>
              <AnimatedNumber value={v.upside} decimals={1} suffix="%" />
            </div>
            <div className="text-[11px] text-muted-foreground mt-2">Margin of Safety: <span className="font-mono text-foreground">{v.marginOfSafety}%</span></div>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}

/* Order book */
export function OrderBookPanel({ company }: { company: Company }) {
  const o = orderBook(company);
  return (
    <GlassCard className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-xs uppercase tracking-wider text-primary font-mono inline-flex items-center gap-1.5">
            <Briefcase className="h-3.5 w-3.5" /> Order Book
          </div>
          <div className="text-sm text-muted-foreground mt-1">Total backlog</div>
        </div>
        <div className="font-display text-2xl font-semibold tabular">
          {formatMoney(o.total, company.currency)}
        </div>
      </div>
      <div className="space-y-3">
        {o.items.map((it, i) => (
          <motion.div
            key={it.type}
            initial={{ opacity: 0, x: -8 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
            className="rounded-xl bg-secondary/40 p-3"
          >
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-foreground">{it.type}</span>
              <span className="font-mono tabular text-foreground">{formatMoney(it.value, company.currency)}</span>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${it.completion}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1 }}
                  className="h-full gradient-primary"
                />
              </div>
              <span className="text-[11px] font-mono text-muted-foreground tabular">{it.completion}%</span>
            </div>
          </motion.div>
        ))}
      </div>
    </GlassCard>
  );
}

/* News feed — live Finnhub when symbol covered, else mock */
export function NewsFeed({ company }: { company: Company }) {
  const liveNews = useCompanyNews(company.liveSymbol ?? null, !!company.liveSymbol);
  const isLive = !!company.liveSymbol && (liveNews.data?.length ?? 0) > 0;

  type Item = { id: string | number; headline: string; source: string; when: string; sentiment: "pos" | "neg" | "neu"; url?: string };
  const items: Item[] = isLive
    ? (liveNews.data as FhNewsItem[]).map((n) => ({
        id: n.id,
        headline: n.headline,
        source: n.source,
        when: relativeTime(n.datetime * 1000),
        sentiment: "neu",
        url: n.url,
      }))
    : mockNews(company).map((n) => ({ id: n.id, headline: n.headline, source: n.source, when: n.time, sentiment: n.sentiment }));

  return (
    <GlassCard className="p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="text-xs uppercase tracking-wider text-primary font-mono inline-flex items-center gap-1.5">
          <Newspaper className="h-3.5 w-3.5" /> Latest News
        </div>
        <span className="text-[10px] font-mono text-muted-foreground inline-flex items-center gap-1.5">
          <span className={`h-1.5 w-1.5 rounded-full ${isLive ? "bg-[var(--bull)] pulse-dot" : "bg-muted-foreground"}`} />
          {isLive ? "LIVE · Finnhub" : "Demo"}
        </span>
      </div>
      <ul className="divide-y divide-border/60 max-h-[420px] overflow-y-auto">
        {items.map((n) => {
          const tone = n.sentiment === "pos" ? "bull" : n.sentiment === "neg" ? "bear" : "muted";
          const label = n.sentiment === "pos" ? "Positive" : n.sentiment === "neg" ? "Negative" : "Neutral";
          const body = (
            <>
              <div className="flex items-start justify-between gap-3">
                <div className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">{n.headline}</div>
                <Pill tone={tone as never}>{label}</Pill>
              </div>
              <div className="mt-1 text-[11px] font-mono text-muted-foreground flex items-center gap-2">
                <span>{n.source}</span>
                <span>·</span>
                <span>{n.when}</span>
              </div>
            </>
          );
          return (
            <li key={n.id} className="py-3 group hover:bg-accent/30 rounded-lg px-2 -mx-2 transition-colors">
              {n.url ? (
                <a href={n.url} target="_blank" rel="noopener noreferrer" className="block">{body}</a>
              ) : (
                <div className="cursor-pointer">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </GlassCard>
  );
}

function relativeTime(ms: number) {
  const diff = Date.now() - ms;
  const m = Math.floor(diff / 60_000);
  if (m < 60) return `${Math.max(1, m)}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

/* Live Market — real ETF batch quotes from Finnhub */
export function LiveMarket() {
  const liveSymbols = tickerLiveMap.map((t) => t.live);
  const { data: batch } = useBatchQuotes(liveSymbols);

  const tickers = marketTickers.map((t) => {
    const map = tickerLiveMap.find((m) => m.symbol === t.symbol);
    const q = map ? batch?.[map.live] : null;
    if (q && q.c > 0) {
      return { ...t, value: q.c, change: q.d ?? 0, pct: q.dp ?? 0, live: true };
    }
    return { ...t, live: false };
  });

  const anyLive = tickers.some((t) => t.live);

  return (
    <GlassCard className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="text-xs uppercase tracking-wider text-primary font-mono inline-flex items-center gap-1.5">
          <Globe className="h-3.5 w-3.5" /> Live Market
        </div>
        <div className="text-[11px] font-mono text-muted-foreground inline-flex items-center gap-1.5">
          <span className={`h-1.5 w-1.5 rounded-full ${anyLive ? "bg-[var(--bull)] pulse-dot" : "bg-muted-foreground"}`} />
          {anyLive ? "Real-time · Finnhub" : "Demo"}
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {tickers.map((t, i) => (
          <motion.div
            key={t.symbol}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.03 }}
            className="rounded-xl bg-secondary/50 p-3"
          >
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono flex items-center gap-1">
              {t.label}
              {t.live && <span className="h-1 w-1 rounded-full bg-[var(--bull)]" />}
            </div>
            <div className="mt-1 font-display text-lg font-semibold tabular">
              {t.value.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </div>
            <div className={`text-[11px] font-mono mt-0.5 ${t.pct >= 0 ? "text-[var(--bull)]" : "text-[var(--bear)]"}`}>
              {t.pct >= 0 ? "▲" : "▼"} {Math.abs(t.change).toFixed(2)} ({Math.abs(t.pct).toFixed(2)}%)
            </div>
          </motion.div>
        ))}
      </div>
    </GlassCard>
  );
}

/* Peer comparison */
export function PeerComparison({ company }: { company: Company }) {
  const list = [company, ...peers(company)];
  const headers = ["Symbol", "Market Cap", "Revenue", "PAT Margin", "PE", "ROE", "Debt/Equity"];
  return (
    <GlassCard className="p-5 overflow-x-auto">
      <div className="text-xs uppercase tracking-wider text-primary font-mono inline-flex items-center gap-1.5 mb-3">
        <GitCompareArrows className="h-3.5 w-3.5" /> Peer Comparison
      </div>
      <table className="w-full text-sm min-w-[640px]">
        <thead>
          <tr className="text-left text-[11px] uppercase tracking-wider text-muted-foreground font-mono">
            {headers.map((h) => (
              <th key={h} className="py-2 px-3 font-medium">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {list.map((p, i) => {
            const isActive = p.symbol === company.symbol;
            return (
              <tr key={p.symbol} className={`border-t border-border/50 ${isActive ? "bg-primary/5" : "hover:bg-accent/30"} transition-colors`}>
                <td className="py-3 px-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{p.logo}</span>
                    <div>
                      <div className="font-medium text-foreground">{p.symbol} {isActive && <Pill tone="primary">You</Pill>}</div>
                      <div className="text-[11px] text-muted-foreground">{p.name}</div>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-3 font-mono tabular">{formatMoney(p.marketCap, p.currency)}</td>
                <td className="py-3 px-3 font-mono tabular">{formatMoney(p.marketCap * 0.42, p.currency)}</td>
                <td className="py-3 px-3 font-mono tabular text-[var(--bull)]">{(16 + p.symbol.length * 0.9).toFixed(1)}%</td>
                <td className="py-3 px-3 font-mono tabular">{p.pe.toFixed(1)}</td>
                <td className="py-3 px-3 font-mono tabular text-[var(--bull)]">{p.roe.toFixed(1)}%</td>
                <td className="py-3 px-3 font-mono tabular">{(0.1 + (p.symbol.length % 5) * 0.08).toFixed(2)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </GlassCard>
  );
}

/* Export bar */
export function ExportBar({ company }: { company: Company }) {
  const handle = async (label: string) => {
    try {
      if (label === "PDF Report") {
        const { downloadResearchPdf } = await import("@/lib/export");
        downloadResearchPdf(company);
        toast.success(`PDF research report for ${company.symbol} downloaded`);
      } else if (label === "Excel") {
        const { downloadCsv } = await import("@/lib/export");
        downloadCsv(company);
        toast.success(`${company.symbol} snapshot exported as CSV`);
      } else if (label === "Print") {
        window.print();
      } else if (label === "Share") {
        const url = typeof window !== "undefined" ? window.location.href : "";
        const text = `${company.name} (${company.exchange}:${company.symbol}) — QuantaEquity research`;
        if (navigator.share) {
          await navigator.share({ title: text, url });
        } else {
          await navigator.clipboard.writeText(`${text}\n${url}`);
          toast.success("Share link copied to clipboard");
        }
      }
    } catch (e) {
      toast.error(`Could not ${label.toLowerCase()}`);
    }
  };

  const actions = [
    { icon: <FileText className="h-4 w-4" />, label: "PDF Report" },
    { icon: <FileSpreadsheet className="h-4 w-4" />, label: "Excel" },
    { icon: <Printer className="h-4 w-4" />, label: "Print" },
    { icon: <Share2 className="h-4 w-4" />, label: "Share" },
  ];
  return (
    <GlassCard className="p-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <div className="text-xs uppercase tracking-wider text-primary font-mono inline-flex items-center gap-1.5">
          <Download className="h-3.5 w-3.5" /> Export Research
        </div>
        <div className="text-sm text-muted-foreground mt-1">Take this entire report — including AI verdict — with you.</div>
      </div>
      <div className="flex flex-wrap gap-2">
        {actions.map((a) => (
          <button
            key={a.label}
            onClick={() => handle(a.label)}
            className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg border border-border bg-card hover:bg-accent text-sm font-medium transition-colors"
          >
            {a.icon} {a.label}
          </button>
        ))}
      </div>
    </GlassCard>
  );
}
