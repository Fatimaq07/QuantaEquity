import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { ThemeProvider } from "@/components/theme-provider";
import { CommandHeader } from "@/components/dashboard/Header";
import { StockChart } from "@/components/dashboard/StockChart";
import { FinancialCharts } from "@/components/dashboard/FinancialCharts";
import { AIResearch } from "@/components/dashboard/AIResearch";
import {
  SwotPanel,
  RiskAnalysis,
  ValuationPanel,
  OrderBookPanel,
  NewsFeed,
  LiveMarket,
  PeerComparison,
  ExportBar,
} from "@/components/dashboard/Panels";
import { ChatAssistant } from "@/components/dashboard/ChatAssistant";
import { StatCard, GlassCard, SectionTitle, Pill, AnimatedNumber } from "@/components/dashboard/primitives";
import { companies, getFinancials, type Company } from "@/lib/mock-data";
import { useLiveCompany } from "@/hooks/use-live-company";
import { ArrowDownRight, ArrowUpRight, Building2, Factory, Radio } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "QuantaEquity — AI-Powered Equity Research Terminal" },
      { name: "description", content: "Bloomberg-style AI equity research dashboard with live charts, financials, SWOT, risk analysis, valuation and an AI analyst assistant for NSE, BSE and US stocks." },
      { property: "og:title", content: "QuantaEquity — AI-Powered Equity Research Terminal" },
      { property: "og:description", content: "Premium AI research dashboard for global equities — live data, AI verdict, valuation, peers and more." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const [active, setActive] = useState<Company>(companies[0]);
  const { company, isLive, provider, updatedAt } = useLiveCompany(active);
  const providerLabel = provider === "yahoo" ? "Yahoo Finance" : provider === "finnhub" ? "Finnhub" : "";
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-background text-foreground">
        <CommandHeader active={company} onPick={setActive} />
        <main className="max-w-[1400px] mx-auto px-4 lg:px-8 py-8 space-y-12">
          <CompanyOverview company={company} isLive={isLive} updatedAt={updatedAt} providerLabel={providerLabel} />
          <FinancialHighlights company={company} />

          <section id="chart">
            <SectionTitle eyebrow="Price Action" title="Live Stock Chart" desc={isLive ? `Streaming OHLC candles from ${providerLabel}. Toggle Area / Candles, auto-refresh every 15s.` : "Demo data — no live coverage configured for this exchange."} />
            <StockChart company={company} />
          </section>

          <section id="ai">
            <SectionTitle eyebrow="AI Equity Research" title="AI Verdict & Deep Insights" desc="Synthesized from fundamentals, sentiment, peer benchmarking and macro context." />
            <AIResearch company={company} />
          </section>

          <section id="charts">
            <SectionTitle eyebrow="Financial Performance" title="Charts & Trends" />
            <FinancialCharts company={company} />
          </section>

          <section id="orderbook" className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <SectionTitle eyebrow="Backlog" title="Order Book" />
              <OrderBookPanel company={company} />
            </div>
            <div>
              <SectionTitle eyebrow="Valuation" title="Intrinsic vs Market" />
              <ValuationPanel company={company} />
            </div>
          </section>

          <section id="swot">
            <SectionTitle eyebrow="Strategy" title="SWOT Analysis" />
            <SwotPanel company={company} />
          </section>

          <section id="risk">
            <SectionTitle eyebrow="Risk" title="Risk Analysis" desc="Color-coded risk meters across debt, cash flow, valuation, market and competition." />
            <RiskAnalysis company={company} />
          </section>

          <section id="news" className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <SectionTitle eyebrow="Markets" title="Live Market Pulse" />
              <LiveMarket />
            </div>
            <div>
              <SectionTitle eyebrow="Newsroom" title="Latest Headlines" />
              <NewsFeed company={company} />
            </div>
          </section>

          <section id="peers">
            <SectionTitle eyebrow="Benchmark" title="Peer Comparison" />
            <PeerComparison company={company} />
          </section>

          <section id="export">
            <ExportBar company={company} />
          </section>

          <Footer />
        </main>

        <ChatAssistant company={company} />
      </div>
    </ThemeProvider>
  );
}

function CompanyOverview({ company, isLive, updatedAt, providerLabel }: { company: Company; isLive: boolean; updatedAt: Date | null; providerLabel: string }) {
  const positive = company.changePct >= 0;
  return (
    <section id="overview" className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <GlassCard className="lg:col-span-2 relative overflow-hidden p-6">
        <div className="absolute inset-0 pointer-events-none opacity-60" style={{ background: "var(--gradient-hero)" }} />
        <div className="relative">
          <div className="flex items-start gap-5 flex-wrap">
            <div className="h-16 w-16 rounded-2xl bg-secondary grid place-items-center text-3xl shadow-elegant">
              {company.logo}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Pill tone="primary">{company.exchange}:{company.symbol}</Pill>
                <Pill tone="info"><Factory className="h-3 w-3" /> {company.sector}</Pill>
                <Pill tone="muted"><Building2 className="h-3 w-3" /> {company.industry}</Pill>
                {isLive ? (
                  <Pill tone="bull"><span className="h-1.5 w-1.5 rounded-full bg-[var(--bull)] pulse-dot" /> LIVE · {providerLabel}</Pill>
                ) : (
                  <Pill tone="warn">DEMO DATA</Pill>
                )}
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-semibold mt-2 text-foreground">{company.name}</h1>
              <p className="text-sm text-muted-foreground mt-2 max-w-2xl leading-relaxed">{company.about}</p>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono">Last Price</div>
              <div className="font-display text-4xl font-bold tabular mt-1">
                <AnimatedNumber value={company.price} decimals={2} prefix={company.currency === "INR" ? "₹" : "$"} />
              </div>
              <motion.div
                key={`${company.symbol}-${company.price}`}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-1 inline-flex items-center gap-1 text-sm font-medium ${positive ? "text-[var(--bull)]" : "text-[var(--bear)]"}`}
              >
                {positive ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                {positive ? "+" : ""}{company.change.toFixed(2)} ({company.changePct.toFixed(2)}%)
              </motion.div>
              <div className="text-[10px] font-mono text-muted-foreground mt-1 inline-flex items-center gap-1">
                <Radio className="h-3 w-3" /> {isLive && updatedAt ? `Updated ${updatedAt.toLocaleTimeString()}` : "As of today"}
              </div>
            </div>
          </div>
        </div>
      </GlassCard>


      <div className="grid grid-cols-2 gap-3">
        <StatCard label="Market Cap" value={company.marketCap} decimals={0} suffix={company.currency === "INR" ? " Cr" : "B"} prefix={company.currency === "INR" ? "₹" : "$"} accent="primary" />
        <StatCard label="P/E Ratio" value={company.pe} decimals={2} accent="info" />
        <StatCard label="P/B Ratio" value={company.pb} decimals={2} accent="info" />
        <StatCard label="Div Yield" value={company.divYield} decimals={2} suffix="%" accent="bull" />
        <StatCard label="ROE" value={company.roe} decimals={2} suffix="%" accent="bull" />
        <StatCard label="ROCE" value={company.roce} decimals={2} suffix="%" accent="bull" />
      </div>

      <div className="lg:col-span-3 grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Day High" value={company.dayHigh} decimals={2} prefix={company.currency === "INR" ? "₹" : "$"} accent="bull" delay={0.05} />
        <StatCard label="Day Low" value={company.dayLow} decimals={2} prefix={company.currency === "INR" ? "₹" : "$"} accent="bear" delay={0.1} />
        <StatCard label="52W High" value={company.yearHigh} decimals={2} prefix={company.currency === "INR" ? "₹" : "$"} accent="bull" delay={0.15} />
        <StatCard label="52W Low" value={company.yearLow} decimals={2} prefix={company.currency === "INR" ? "₹" : "$"} accent="bear" delay={0.2} />
      </div>
    </section>
  );
}

function FinancialHighlights({ company }: { company: Company }) {
  const f = getFinancials(company);
  const cur = company.currency;
  const prefix = cur === "INR" ? "₹" : "$";
  const suffix = cur === "INR" ? " Cr" : "B";
  return (
    <section id="highlights">
      <SectionTitle eyebrow="Fundamentals" title="Financial Highlights" desc="Trailing twelve-month snapshot with growth & margins." />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        <StatCard label="Revenue" value={f.revenue} decimals={0} prefix={prefix} suffix={suffix} change={f.revenueGrowth} accent="primary" />
        <StatCard label="EBITDA" value={f.ebitda} decimals={0} prefix={prefix} suffix={suffix} accent="info" delay={0.05} />
        <StatCard label="PAT" value={f.pat} decimals={0} prefix={prefix} suffix={suffix} change={f.patGrowth} accent="bull" delay={0.1} />
        <StatCard label="EPS" value={f.eps} decimals={2} prefix={prefix} accent="bull" delay={0.15} />
        <StatCard label="Cash Flow" value={f.cashFlow} decimals={0} prefix={prefix} suffix={suffix} accent="info" delay={0.2} />
        <StatCard label="Debt" value={f.debt} decimals={0} prefix={prefix} suffix={suffix} accent="bear" delay={0.25} />
        <StatCard label="Net Worth" value={f.netWorth} decimals={0} prefix={prefix} suffix={suffix} accent="primary" delay={0.3} />
        <StatCard label="EBITDA Margin" value={f.ebitdaMargin} decimals={2} suffix="%" accent="bull" delay={0.35} />
        <StatCard label="PAT Margin" value={f.patMargin} decimals={2} suffix="%" accent="bull" delay={0.4} />
        <StatCard label="Revenue Growth" value={f.revenueGrowth} decimals={2} suffix="%" accent="info" delay={0.45} />
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="pt-8 pb-4 border-t border-border/60 text-center">
      <div className="text-xs text-muted-foreground">
        © {new Date().getFullYear()} QuantaEquity — AI Equity Research Terminal. All data shown is illustrative.
      </div>
      <div className="text-[10px] font-mono text-muted-foreground/70 mt-1.5 uppercase tracking-wider">
        Not investment advice. For research & education only.
      </div>
    </footer>
  );
}
