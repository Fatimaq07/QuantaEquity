import { useEffect, useMemo, useState } from "react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine,
} from "recharts";
import { motion } from "framer-motion";
import { generatePriceSeries, rangeOptions, type Company, formatPrice } from "@/lib/mock-data";
import { useLiveCandles, type Timeframe } from "@/hooks/use-market-data";
import { GlassCard } from "./primitives";
import {
  Activity, ArrowUpRight, ArrowDownRight,
  CandlestickChart as CandleIcon, AreaChart as AreaIcon,
  Maximize2, Minimize2, ExternalLink,
} from "lucide-react";
import { Link } from "@tanstack/react-router";

type Mode = "area" | "candle";

type Row = {
  t: string;
  open: number; high: number; low: number; close: number;
  price: number; volume: number;
};

export function StockChart({ company }: { company: Company }) {
  const [range, setRange] = useState<Timeframe>("1M");
  const [mode, setMode] = useState<Mode>("candle");
  const [full, setFull] = useState(false);
  const candles = useLiveCandles(company, range);

  const days = rangeOptions.find((r) => r.id === range)!.days;

  const data = useMemo<Row[]>(() => {
    if (candles.data) {
      const { t, o, h, l, c, v } = candles.data;
      return t.map((ts, i) => {
        const intraday = range === "1D" || range === "5D";
        const d = new Date(ts * 1000);
        const label = intraday
          ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
          : d.toLocaleDateString([], { day: "2-digit", month: "short", year: range === "5Y" || range === "MAX" ? "2-digit" : undefined });
        return {
          t: label,
          open: +o[i].toFixed(2),
          high: +h[i].toFixed(2),
          low: +l[i].toFixed(2),
          close: +c[i].toFixed(2),
          price: +c[i].toFixed(2),
          volume: v[i] ?? 0,
        };
      });
    }
    return generatePriceSeries(company.symbol, days, company.price).map((p) => ({
      t: p.t,
      open: p.price, high: p.price * 1.01, low: p.price * 0.99, close: p.price,
      price: p.price,
      volume: p.volume,
    }));
  }, [candles.data, company.symbol, company.price, days, range]);

  const first = data[0]?.close ?? company.price;
  const last = data[data.length - 1]?.close ?? company.price;
  const diff = last - first;
  const pct = (diff / first) * 100;
  const positive = diff >= 0;
  const color = positive ? "var(--bull)" : "var(--bear)";
  const isLive = !!candles.data;

  // Esc closes fullscreen
  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFull(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [full]);

  const body = (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground font-mono">
            <Activity className="h-3.5 w-3.5 text-primary" />
            {isLive ? "Live Chart" : "Demo Chart"} · {company.exchange}:{company.symbol}
            <span className={`h-1.5 w-1.5 rounded-full ${isLive ? "bg-[var(--bull)] pulse-dot" : "bg-muted-foreground"}`} />
          </div>
          <div className="mt-2 flex items-end gap-3">
            <div className="font-display text-4xl font-semibold tabular">
              {formatPrice(last, company.currency)}
            </div>
            <div className={`flex items-center gap-1 text-sm font-medium mb-1 ${positive ? "text-[var(--bull)]" : "text-[var(--bear)]"}`}>
              {positive ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
              {positive ? "+" : ""}{diff.toFixed(2)} ({pct.toFixed(2)}%)
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-secondary/60 border border-border/60">
            <button
              onClick={() => setMode("area")}
              className={`relative px-2.5 py-1.5 text-xs rounded-lg transition-colors inline-flex items-center gap-1.5 ${mode === "area" ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {mode === "area" && <motion.span layoutId="mode-pill" className="absolute inset-0 rounded-lg gradient-primary shadow-glow" transition={{ type: "spring", duration: 0.4 }} />}
              <span className="relative inline-flex items-center gap-1.5"><AreaIcon className="h-3.5 w-3.5" /> Area</span>
            </button>
            <button
              onClick={() => setMode("candle")}
              className={`relative px-2.5 py-1.5 text-xs rounded-lg transition-colors inline-flex items-center gap-1.5 ${mode === "candle" ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {mode === "candle" && <motion.span layoutId="mode-pill" className="absolute inset-0 rounded-lg gradient-primary shadow-glow" transition={{ type: "spring", duration: 0.4 }} />}
              <span className="relative inline-flex items-center gap-1.5"><CandleIcon className="h-3.5 w-3.5" /> Candles</span>
            </button>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-secondary/60 border border-border/60">
            {rangeOptions.map((r) => (
              <button
                key={r.id}
                onClick={() => setRange(r.id)}
                className={`relative px-3 py-1.5 text-xs font-mono uppercase tracking-wider rounded-lg transition-colors ${
                  range === r.id ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {range === r.id && (
                  <motion.span layoutId="range-pill" className="absolute inset-0 rounded-lg gradient-primary shadow-glow" transition={{ type: "spring", duration: 0.4 }} />
                )}
                <span className="relative">{r.id}</span>
              </button>
            ))}
          </div>

          <Link
            to="/chart/$symbol"
            params={{ symbol: company.symbol }}
            title="Open dedicated chart view"
            className="p-2 rounded-xl bg-secondary/60 border border-border/60 text-muted-foreground hover:text-foreground transition-colors inline-flex"
          >
            <ExternalLink className="h-4 w-4" />
          </Link>

          <button
            onClick={() => setFull((v) => !v)}
            title={full ? "Exit fullscreen (Esc)" : "Fullscreen"}
            className="p-2 rounded-xl bg-secondary/60 border border-border/60 text-muted-foreground hover:text-foreground transition-colors"
          >
            {full ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div className={full ? "flex-1 -mx-2" : "h-72 -mx-2"}>
        {mode === "area" ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 8, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id={`grad-${company.symbol}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.45} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="t" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} minTickGap={40} />
              <YAxis domain={["dataMin", "dataMax"]} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} width={50} tickFormatter={(v) => (typeof v === "number" ? v.toFixed(0) : v)} orientation="right" />
              <Tooltip
                contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12, boxShadow: "var(--shadow-elegant)" }}
                labelStyle={{ color: "var(--muted-foreground)", fontFamily: "var(--font-mono)" }}
                formatter={(v) => [formatPrice(Number(v), company.currency), "Price"] as [string, string]}
              />
              <ReferenceLine y={first} stroke="var(--border)" strokeDasharray="3 3" />
              <Area type="monotone" dataKey="price" stroke={color} strokeWidth={2} fill={`url(#grad-${company.symbol})`} isAnimationActive animationDuration={800} />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <CandleSvg data={data} currency={company.currency} prevClose={first} />
        )}
      </div>

      <div className="mt-4 grid grid-cols-4 gap-3 text-xs">
        {[
          { l: "Open", v: data[0]?.open ?? data[0]?.close },
          { l: "High", v: Math.max(...data.map((d) => d.high)) },
          { l: "Low", v: Math.min(...data.map((d) => d.low)) },
          { l: "Volume", v: data.reduce((a, b) => a + b.volume, 0) / Math.max(1, data.length) },
        ].map((s) => (
          <div key={s.l} className="rounded-lg bg-secondary/40 px-3 py-2">
            <div className="uppercase tracking-wider text-[10px] text-muted-foreground font-mono">{s.l}</div>
            <div className="font-mono tabular text-foreground mt-0.5">
              {s.l === "Volume" ? Math.round(s.v ?? 0).toLocaleString() : formatPrice(s.v ?? 0, company.currency)}
            </div>
          </div>
        ))}
      </div>
    </>
  );

  if (full) {
    return (
      <div className="fixed inset-0 z-[100] bg-background/95 backdrop-blur-xl p-6 flex flex-col">
        {body}
      </div>
    );
  }

  return <GlassCard className="p-6">{body}</GlassCard>;
}

/** SVG-rendered candlestick chart with proper wick + body, hover crosshair tooltip. */
function CandleSvg({ data, currency, prevClose }: { data: Row[]; currency: "INR" | "USD"; prevClose: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const [size, setSize] = useState({ w: 800, h: 320 });
  const ref = (node: HTMLDivElement | null) => {
    if (!node) return;
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) {
        const cr = e.contentRect;
        setSize({ w: Math.max(320, cr.width), h: Math.max(220, cr.height) });
      }
    });
    ro.observe(node);
  };
  if (data.length === 0) return null;
  return (
    <div ref={ref} className="relative w-full h-full" style={{ minHeight: 280 }}>
      <CandleInner data={data} currency={currency} prevClose={prevClose} hover={hover} setHover={setHover} width={size.w} height={size.h} />
    </div>
  );
}


function CandleInner({ data, currency, prevClose, hover, setHover, width, height }: {
  data: Row[]; currency: "INR" | "USD"; prevClose: number;
  hover: number | null; setHover: (i: number | null) => void;
  width?: number; height?: number;
}) {
  // ResponsiveContainer injects width/height
  const W = width ?? 800;
  const H = height ?? 320;
  const padL = 8, padR = 56, padT = 12, padB = 24;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const min = Math.min(...data.map((d) => d.low));
  const max = Math.max(...data.map((d) => d.high));
  const pad = (max - min) * 0.05 || 1;
  const yMin = min - pad, yMax = max + pad;
  const yScale = (v: number) => padT + ((yMax - v) / (yMax - yMin)) * innerH;

  const slot = innerW / data.length;
  const bodyW = Math.max(1, Math.min(14, slot * 0.7));

  // y-axis ticks (5 evenly spaced)
  const ticks = Array.from({ length: 5 }, (_, i) => yMin + ((yMax - yMin) * i) / 4);
  // x-axis ticks: ~6 labels
  const xStep = Math.max(1, Math.floor(data.length / 6));

  const hoverRow = hover != null ? data[hover] : null;
  const hx = hover != null ? padL + slot * (hover + 0.5) : 0;

  return (
    <svg
      width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none"
      onMouseLeave={() => setHover(null)}
      onMouseMove={(e) => {
        const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * W;
        const idx = Math.max(0, Math.min(data.length - 1, Math.floor((x - padL) / slot)));
        setHover(idx);
      }}
      style={{ overflow: "visible" }}
    >
      {/* horizontal gridlines + y labels */}
      {ticks.map((t, i) => (
        <g key={i}>
          <line x1={padL} x2={padL + innerW} y1={yScale(t)} y2={yScale(t)} stroke="var(--border)" strokeOpacity={0.35} strokeDasharray="2 3" />
          <text x={W - padR + 6} y={yScale(t) + 3} fontSize="10" fill="var(--muted-foreground)" fontFamily="var(--font-mono)">
            {t.toFixed(t > 1000 ? 0 : 2)}
          </text>
        </g>
      ))}

      {/* prev close reference */}
      <line x1={padL} x2={padL + innerW} y1={yScale(prevClose)} y2={yScale(prevClose)} stroke="var(--muted-foreground)" strokeOpacity={0.5} strokeDasharray="4 4" />

      {/* candles */}
      {data.map((d, i) => {
        const up = d.close >= d.open;
        const c = up ? "var(--bull)" : "var(--bear)";
        const cx = padL + slot * (i + 0.5);
        const yHi = yScale(d.high), yLo = yScale(d.low);
        const yOpen = yScale(d.open), yClose = yScale(d.close);
        const yTop = Math.min(yOpen, yClose);
        const bh = Math.max(1, Math.abs(yClose - yOpen));
        return (
          <g key={i}>
            <line x1={cx} x2={cx} y1={yHi} y2={yLo} stroke={c} strokeWidth={1} />
            <rect x={cx - bodyW / 2} y={yTop} width={bodyW} height={bh} fill={c} stroke={c} strokeWidth={1} />
          </g>
        );
      })}

      {/* x labels */}
      {data.map((d, i) => (i % xStep === 0 ? (
        <text key={`x-${i}`} x={padL + slot * (i + 0.5)} y={H - 6} fontSize="10" textAnchor="middle" fill="var(--muted-foreground)" fontFamily="var(--font-mono)">
          {d.t}
        </text>
      ) : null))}

      {/* crosshair */}
      {hoverRow && (
        <g pointerEvents="none">
          <line x1={hx} x2={hx} y1={padT} y2={padT + innerH} stroke="var(--foreground)" strokeOpacity={0.25} strokeDasharray="3 3" />
          <line x1={padL} x2={padL + innerW} y1={yScale(hoverRow.close)} y2={yScale(hoverRow.close)} stroke="var(--foreground)" strokeOpacity={0.25} strokeDasharray="3 3" />
        </g>
      )}

      {/* tooltip box */}
      {hoverRow && (
        <foreignObject x={Math.min(W - 200, Math.max(0, hx + 8))} y={padT + 4} width={190} height={120}>
          <div className="rounded-xl border border-border bg-popover/95 backdrop-blur px-3 py-2 text-xs shadow-elegant">
            <div className="font-mono text-muted-foreground mb-1">{hoverRow.t}</div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 font-mono">
              <span className="text-muted-foreground">O</span><span className="text-right tabular">{formatPrice(hoverRow.open, currency)}</span>
              <span className="text-muted-foreground">H</span><span className="text-right tabular text-[var(--bull)]">{formatPrice(hoverRow.high, currency)}</span>
              <span className="text-muted-foreground">L</span><span className="text-right tabular text-[var(--bear)]">{formatPrice(hoverRow.low, currency)}</span>
              <span className="text-muted-foreground">C</span>
              <span className={`text-right tabular ${hoverRow.close >= hoverRow.open ? "text-[var(--bull)]" : "text-[var(--bear)]"}`}>
                {formatPrice(hoverRow.close, currency)}
              </span>
              <span className="text-muted-foreground">Vol</span><span className="text-right tabular">{Math.round(hoverRow.volume).toLocaleString()}</span>
            </div>
          </div>
        </foreignObject>
      )}
    </svg>
  );
}
