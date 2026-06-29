import { useTheme } from "next-themes";
import { Moon, Sun, Search, LineChart, Bell, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { companies, marketTickers, tickerLiveMap, type Company } from "@/lib/mock-data";
import { useBatchQuotes } from "@/hooks/use-finnhub";
import { motion, AnimatePresence } from "framer-motion";

export function CommandHeader({
  active,
  onPick,
}: { active: Company; onPick: (c: Company) => void }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const matches = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return companies.slice(0, 5);
    return companies
      .filter(
        (c) =>
          c.symbol.toLowerCase().includes(s) ||
          c.name.toLowerCase().includes(s) ||
          c.sector.toLowerCase().includes(s),
      )
      .slice(0, 6);
  }, [q]);

  return (
    <header className="sticky top-0 z-40 glass-strong border-b border-border/70">
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8 h-16 flex items-center gap-4">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl gradient-primary grid place-items-center shadow-glow">
            <LineChart className="h-5 w-5 text-primary-foreground" />
          </div>
          <div className="leading-tight">
            <div className="font-display font-semibold text-foreground">Quanta<span className="text-primary">Equity</span></div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground font-mono">AI Research Terminal</div>
          </div>
        </div>

        <div className="relative flex-1 max-w-xl mx-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => { setQ(e.target.value); setOpen(true); }}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            placeholder="Search company, NSE/BSE/US symbol..."
            className="w-full bg-secondary/60 border border-border/60 rounded-xl pl-9 pr-20 h-10 text-sm placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring focus:bg-background transition"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono px-1.5 py-0.5 rounded border border-border bg-background text-muted-foreground">
            ⌘K
          </kbd>
          <AnimatePresence>
            {open && matches.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.15 }}
                className="absolute top-full mt-2 w-full glass-strong rounded-xl shadow-elegant overflow-hidden"
              >
                {matches.map((c) => (
                  <button
                    key={c.symbol}
                    onMouseDown={(e) => { e.preventDefault(); onPick(c); setOpen(false); setQ(""); }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-accent/60 text-left transition-colors"
                  >
                    <div className="h-8 w-8 grid place-items-center rounded-lg bg-secondary text-base">{c.logo}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-foreground truncate">{c.name}</div>
                      <div className="text-[11px] text-muted-foreground font-mono">{c.exchange}:{c.symbol} · {c.sector}</div>
                    </div>
                    <div className={`text-xs font-mono ${c.changePct >= 0 ? "text-[var(--bull)]" : "text-[var(--bear)]"}`}>
                      {c.changePct >= 0 ? "+" : ""}{c.changePct.toFixed(2)}%
                    </div>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/60 border border-border/60">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--bull)] pulse-dot" />
          <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Live Market</span>
        </div>

        <button
          aria-label="Notifications"
          onClick={() => toast.info(`${active.symbol} alerts: 3 new headlines, AI verdict updated.`)}
          className="h-9 w-9 grid place-items-center rounded-lg hover:bg-accent transition-colors text-muted-foreground"
        >
          <Bell className="h-4 w-4" />
        </button>
        <button
          aria-label="Toggle theme"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="h-9 w-9 grid place-items-center rounded-lg hover:bg-accent transition-colors text-muted-foreground"
        >
          {mounted && theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <button
          onClick={() => toast.success("QuantaEquity Pro coming soon — you've been added to the waitlist.")}
          className="hidden md:inline-flex items-center gap-2 h-9 px-3.5 rounded-lg gradient-primary text-primary-foreground text-sm font-medium shadow-glow hover:opacity-95 transition"
        >
          <Sparkles className="h-4 w-4" /> Upgrade
        </button>

        {/* Tiny active company chip on mobile */}
        <div className="md:hidden text-xs font-mono text-muted-foreground">{active.symbol}</div>
      </div>

      <TickerBar />
    </header>
  );
}

function TickerBar() {
  const liveSymbols = tickerLiveMap.map((t) => t.live);
  const { data: batch } = useBatchQuotes(liveSymbols);
  const tickers = marketTickers.map((t) => {
    const map = tickerLiveMap.find((m) => m.symbol === t.symbol);
    const q = map ? batch?.[map.live] : null;
    if (q && q.c > 0) return { ...t, value: q.c, change: q.d ?? 0, pct: q.dp ?? 0 };
    return t;
  });
  const doubled = [...tickers, ...tickers];
  return (
    <div className="relative border-t border-border/60 bg-background/40 overflow-hidden">
      <div className="flex ticker-track whitespace-nowrap py-2">
        {doubled.map((t, i) => (
          <div key={i} className="flex items-center gap-2 px-5 text-xs font-mono">
            <span className="text-muted-foreground uppercase tracking-wider">{t.label}</span>
            <span className="text-foreground tabular">{t.value.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
            <span className={t.pct >= 0 ? "text-[var(--bull)]" : "text-[var(--bear)]"}>
              {t.pct >= 0 ? "▲" : "▼"} {Math.abs(t.pct).toFixed(2)}%
            </span>
            <span className="text-border">|</span>
          </div>
        ))}
      </div>
    </div>
  );
}
