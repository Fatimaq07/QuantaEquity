import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ZoomIn, ZoomOut, RotateCcw, AreaChart as AreaIcon, CandlestickChart as CandleIcon, ArrowUpRight, ArrowDownRight, Share2 } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { toast } from "sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { companies, formatPrice, symbolIndex, type Company } from "@/lib/mock-data";
import { useLiveCandles, type Timeframe } from "@/hooks/use-market-data";
import { useLiveCompany } from "@/hooks/use-live-company";

type Row = { t: string; open: number; high: number; low: number; close: number; volume: number };
type Mode = "area" | "candle";

const TIMEFRAMES: Timeframe[] = ["1D", "5D", "1M", "6M", "1Y", "5Y", "MAX"];

export const Route = createFileRoute("/chart/$symbol")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.symbol} Chart — QuantaEquity` },
      { name: "description", content: `Full-screen live price chart for ${params.symbol} with timeframe and zoom controls.` },
    ],
  }),
  component: ChartScreen,
});

function ChartScreen() {
  const { symbol } = Route.useParams();
  const navigate = useNavigate();
  const base = symbolIndex[symbol] ?? companies[0];
  const { company, isLive, provider } = useLiveCompany(base);
  const providerLabel = provider === "yahoo" ? "Yahoo Finance" : provider === "finnhub" ? "Finnhub" : "Demo";

  const [tf, setTf] = useState<Timeframe>("1M");
  const [mode, setMode] = useState<Mode>("candle");
  // zoom = number of visible candles from the right (window). null = all
  const [visible, setVisible] = useState<number | null>(null);
  const [offset, setOffset] = useState(0); // pan from the right

  const candles = useLiveCandles(company, tf);

  const data = useMemo<Row[]>(() => {
    if (!candles.data) return [];
    const { t, o, h, l, c, v } = candles.data;
    const intraday = tf === "1D" || tf === "5D";
    return t.map((ts, i) => {
      const d = new Date(ts * 1000);
      const label = intraday
        ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        : d.toLocaleDateString([], { day: "2-digit", month: "short", year: tf === "5Y" || tf === "MAX" ? "2-digit" : undefined });
      return { t: label, open: o[i], high: h[i], low: l[i], close: c[i], volume: v[i] ?? 0 };
    });
  }, [candles.data, tf]);

  // visible window
  useEffect(() => { setVisible(null); setOffset(0); }, [tf, symbol]);

  const view = useMemo(() => {
    if (!data.length) return data;
    if (visible == null) return data;
    const end = data.length - offset;
    const start = Math.max(0, end - visible);
    return data.slice(start, end);
  }, [data, visible, offset]);

  const zoomIn = () => {
    const cur = visible ?? data.length;
    const next = Math.max(10, Math.floor(cur * 0.6));
    setVisible(next);
  };
  const zoomOut = () => {
    const cur = visible ?? data.length;
    const next = Math.min(data.length, Math.floor(cur * 1.6) + 1);
    setVisible(next >= data.length ? null : next);
    setOffset(0);
  };
  const reset = () => { setVisible(null); setOffset(0); };

  const onWheel = (e: React.WheelEvent) => {
    if (!data.length) return;
    e.preventDefault();
    if (e.shiftKey) {
      // pan
      const step = Math.max(1, Math.floor((visible ?? data.length) * 0.05));
      setOffset((o) => Math.min(data.length - (visible ?? data.length), Math.max(0, o + (e.deltaY > 0 ? -step : step))));
    } else {
      e.deltaY > 0 ? zoomOut() : zoomIn();
    }
  };

  const first = view[0]?.close ?? company.price;
  const last = view[view.length - 1]?.close ?? company.price;
  const diff = last - first;
  const pct = first ? (diff / first) * 100 : 0;
  const positive = diff >= 0;
  const color = positive ? "var(--bull)" : "var(--bear)";

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: `${company.symbol} chart`, url });
      else { await navigator.clipboard.writeText(url); toast.success("Chart URL copied to clipboard"); }
    } catch { /* ignore */ }
  };

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        <header className="sticky top-0 z-30 glass-strong border-b border-border/70 px-4 lg:px-8 h-14 flex items-center gap-3">
          <button onClick={() => navigate({ to: "/" })} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Dashboard
          </button>
          <div className="h-5 w-px bg-border" />
          <div className="text-2xl">{company.logo}</div>
          <div className="leading-tight min-w-0">
            <div className="text-sm font-semibold truncate">{company.name}</div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono">
              {company.exchange}:{company.symbol} · <span className={isLive ? "text-[var(--bull)]" : ""}>{isLive ? `LIVE · ${providerLabel}` : "DEMO"}</span>
            </div>
          </div>
          <div className="ml-3 flex items-end gap-2 min-w-0">
            <div className="font-display text-xl font-semibold tabular">{formatPrice(last, company.currency)}</div>
            <div className={`text-xs font-medium inline-flex items-center gap-0.5 ${positive ? "text-[var(--bull)]" : "text-[var(--bear)]"}`}>
              {positive ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
              {positive ? "+" : ""}{diff.toFixed(2)} ({pct.toFixed(2)}%)
            </div>
          </div>

          <div className="ml-auto flex items-center gap-2 flex-wrap">
            {/* Symbol switcher */}
            <select
              value={company.symbol}
              onChange={(e) => navigate({ to: "/chart/$symbol", params: { symbol: e.target.value } })}
              className="bg-secondary/60 border border-border rounded-lg h-8 px-2 text-xs font-mono"
            >
              {companies.map((c) => <option key={c.symbol} value={c.symbol}>{c.exchange}:{c.symbol}</option>)}
            </select>

            <button onClick={share} title="Share chart URL" className="h-8 w-8 grid place-items-center rounded-lg border border-border bg-card hover:bg-accent text-muted-foreground">
              <Share2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </header>

        <div className="px-4 lg:px-8 py-3 border-b border-border/60 flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-secondary/60 border border-border/60">
            {(["area", "candle"] as Mode[]).map((m) => (
              <button key={m} onClick={() => setMode(m)} className={`relative px-2.5 py-1.5 text-xs rounded-lg inline-flex items-center gap-1.5 ${mode === m ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                {mode === m && <motion.span layoutId="cs-mode" className="absolute inset-0 rounded-lg gradient-primary shadow-glow" transition={{ type: "spring", duration: 0.4 }} />}
                <span className="relative inline-flex items-center gap-1.5">{m === "area" ? <AreaIcon className="h-3.5 w-3.5" /> : <CandleIcon className="h-3.5 w-3.5" />} {m === "area" ? "Area" : "Candles"}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-secondary/60 border border-border/60">
            {TIMEFRAMES.map((r) => (
              <button key={r} onClick={() => setTf(r)} className={`relative px-3 py-1.5 text-xs font-mono uppercase tracking-wider rounded-lg ${tf === r ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                {tf === r && <motion.span layoutId="cs-tf" className="absolute inset-0 rounded-lg gradient-primary shadow-glow" transition={{ type: "spring", duration: 0.4 }} />}
                <span className="relative">{r}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-secondary/60 border border-border/60">
            <button onClick={zoomOut} title="Zoom out" className="h-7 w-7 grid place-items-center rounded-lg hover:bg-accent text-muted-foreground"><ZoomOut className="h-3.5 w-3.5" /></button>
            <button onClick={zoomIn} title="Zoom in" className="h-7 w-7 grid place-items-center rounded-lg hover:bg-accent text-muted-foreground"><ZoomIn className="h-3.5 w-3.5" /></button>
            <button onClick={reset} title="Reset" className="h-7 w-7 grid place-items-center rounded-lg hover:bg-accent text-muted-foreground"><RotateCcw className="h-3.5 w-3.5" /></button>
          </div>
          <div className="text-[10px] font-mono text-muted-foreground">
            {view.length}/{data.length} bars · scroll to zoom · shift+scroll to pan
          </div>
          <Link to="/" className="ml-auto text-xs text-primary hover:underline">← Back to dashboard</Link>
        </div>

        <div className="flex-1 px-4 lg:px-8 py-4" onWheel={onWheel}>
          {candles.isLoading && <div className="h-full grid place-items-center text-muted-foreground text-sm">Loading chart…</div>}
          {!candles.isLoading && view.length === 0 && <div className="h-full grid place-items-center text-muted-foreground text-sm">No data for this timeframe.</div>}
          {view.length > 0 && (
            mode === "area" ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={view} margin={{ top: 10, right: 8, bottom: 0, left: 0 }}>
                  <defs>
                    <linearGradient id={`fs-grad`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={color} stopOpacity={0.45} />
                      <stop offset="100%" stopColor={color} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="t" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} minTickGap={50} />
                  <YAxis domain={["dataMin", "dataMax"]} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} width={64} orientation="right" tickFormatter={(v) => (typeof v === "number" ? v.toFixed(0) : v)} />
                  <Tooltip
                    contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }}
                    formatter={(v) => [formatPrice(Number(v), company.currency), "Price"] as [string, string]}
                  />
                  <ReferenceLine y={first} stroke="var(--border)" strokeDasharray="3 3" />
                  <Area type="monotone" dataKey="close" stroke={color} strokeWidth={2} fill="url(#fs-grad)" isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <CandleCanvas data={view} prevClose={first} currency={company.currency} />
            )
          )}
        </div>
      </div>
    </ThemeProvider>
  );
}

function CandleCanvas({ data, prevClose, currency }: { data: Row[]; prevClose: number; currency: "INR" | "USD" }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 1200, h: 600 });
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    if (!wrap.current) return;
    const ro = new ResizeObserver((es) => {
      for (const e of es) setSize({ w: Math.max(320, e.contentRect.width), h: Math.max(280, e.contentRect.height) });
    });
    ro.observe(wrap.current);
    return () => ro.disconnect();
  }, []);

  const W = size.w, H = size.h;
  const padL = 8, padR = 64, padT = 12, padB = 28;
  const innerW = W - padL - padR, innerH = H - padT - padB;
  const min = Math.min(...data.map((d) => d.low));
  const max = Math.max(...data.map((d) => d.high));
  const pad = (max - min) * 0.05 || 1;
  const yMin = min - pad, yMax = max + pad;
  const yScale = (v: number) => padT + ((yMax - v) / (yMax - yMin)) * innerH;
  const slot = innerW / data.length;
  const bodyW = Math.max(1, Math.min(16, slot * 0.7));
  const ticks = Array.from({ length: 6 }, (_, i) => yMin + ((yMax - yMin) * i) / 5);
  const xStep = Math.max(1, Math.floor(data.length / 8));
  const hoverRow = hover != null ? data[hover] : null;
  const hx = hover != null ? padL + slot * (hover + 0.5) : 0;

  return (
    <div ref={wrap} className="relative w-full h-full" style={{ minHeight: 320 }}>
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none"
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          const x = ((e.clientX - r.left) / r.width) * W;
          const idx = Math.max(0, Math.min(data.length - 1, Math.floor((x - padL) / slot)));
          setHover(idx);
        }}>
        {ticks.map((t, i) => (
          <g key={i}>
            <line x1={padL} x2={padL + innerW} y1={yScale(t)} y2={yScale(t)} stroke="var(--border)" strokeOpacity={0.3} strokeDasharray="2 3" />
            <text x={W - padR + 6} y={yScale(t) + 3} fontSize="11" fill="var(--muted-foreground)" fontFamily="var(--font-mono)">{t.toFixed(t > 1000 ? 0 : 2)}</text>
          </g>
        ))}
        <line x1={padL} x2={padL + innerW} y1={yScale(prevClose)} y2={yScale(prevClose)} stroke="var(--muted-foreground)" strokeOpacity={0.5} strokeDasharray="4 4" />
        {data.map((d, i) => {
          const up = d.close >= d.open;
          const c = up ? "var(--bull)" : "var(--bear)";
          const cx = padL + slot * (i + 0.5);
          const yTop = Math.min(yScale(d.open), yScale(d.close));
          const bh = Math.max(1, Math.abs(yScale(d.close) - yScale(d.open)));
          return (
            <g key={i}>
              <line x1={cx} x2={cx} y1={yScale(d.high)} y2={yScale(d.low)} stroke={c} strokeWidth={1} />
              <rect x={cx - bodyW / 2} y={yTop} width={bodyW} height={bh} fill={c} stroke={c} />
            </g>
          );
        })}
        {data.map((d, i) => i % xStep === 0 ? (
          <text key={`x-${i}`} x={padL + slot * (i + 0.5)} y={H - 8} fontSize="11" textAnchor="middle" fill="var(--muted-foreground)" fontFamily="var(--font-mono)">{d.t}</text>
        ) : null)}
        {hoverRow && (
          <g pointerEvents="none">
            <line x1={hx} x2={hx} y1={padT} y2={padT + innerH} stroke="var(--foreground)" strokeOpacity={0.25} strokeDasharray="3 3" />
            <line x1={padL} x2={padL + innerW} y1={yScale(hoverRow.close)} y2={yScale(hoverRow.close)} stroke="var(--foreground)" strokeOpacity={0.25} strokeDasharray="3 3" />
          </g>
        )}
        {hoverRow && (
          <foreignObject x={Math.min(W - 220, Math.max(0, hx + 8))} y={padT + 4} width={210} height={140}>
            <div className="rounded-xl border border-border bg-popover/95 backdrop-blur px-3 py-2 text-xs shadow-elegant">
              <div className="font-mono text-muted-foreground mb-1">{hoverRow.t}</div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 font-mono">
                <span className="text-muted-foreground">O</span><span className="text-right tabular">{formatPrice(hoverRow.open, currency)}</span>
                <span className="text-muted-foreground">H</span><span className="text-right tabular text-[var(--bull)]">{formatPrice(hoverRow.high, currency)}</span>
                <span className="text-muted-foreground">L</span><span className="text-right tabular text-[var(--bear)]">{formatPrice(hoverRow.low, currency)}</span>
                <span className="text-muted-foreground">C</span>
                <span className={`text-right tabular ${hoverRow.close >= hoverRow.open ? "text-[var(--bull)]" : "text-[var(--bear)]"}`}>{formatPrice(hoverRow.close, currency)}</span>
                <span className="text-muted-foreground">Vol</span><span className="text-right tabular">{Math.round(hoverRow.volume).toLocaleString()}</span>
              </div>
            </div>
          </foreignObject>
        )}
      </svg>
    </div>
  );
}
