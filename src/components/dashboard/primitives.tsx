import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect, type ReactNode } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

export function AnimatedNumber({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  className = "",
}: { value: number; decimals?: number; prefix?: string; suffix?: string; className?: string }) {
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (v) =>
    `${prefix}${v.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`,
  );
  useEffect(() => {
    const controls = animate(mv, value, { duration: 1.2, ease: [0.22, 1, 0.36, 1] });
    return () => controls.stop();
  }, [value, mv]);
  return <motion.span className={`tabular ${className}`}>{rounded}</motion.span>;
}

export function GlassCard({
  children,
  className = "",
  delay = 0,
}: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`glass rounded-2xl shadow-elegant ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function StatCard({
  label,
  value,
  decimals = 2,
  prefix = "",
  suffix = "",
  change,
  hint,
  accent = "primary",
  delay = 0,
}: {
  label: string;
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  change?: number;
  hint?: string;
  accent?: "primary" | "bull" | "bear" | "warn" | "info" | "muted";
  delay?: number;
}) {
  const accentMap: Record<string, string> = {
    primary: "from-primary/30 to-primary/5",
    bull: "from-[var(--bull)]/30 to-[var(--bull)]/5",
    bear: "from-[var(--bear)]/30 to-[var(--bear)]/5",
    warn: "from-[var(--warn)]/30 to-[var(--warn)]/5",
    info: "from-[var(--info)]/30 to-[var(--info)]/5",
    muted: "from-muted to-transparent",
  };
  return (
    <GlassCard delay={delay} className="group relative overflow-hidden p-5 hover:-translate-y-0.5 transition-transform">
      <div className={`pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-gradient-to-br ${accentMap[accent]} blur-2xl opacity-60 group-hover:opacity-100 transition-opacity`} />
      <div className="relative">
        <div className="text-xs uppercase tracking-wider text-muted-foreground font-medium">{label}</div>
        <div className="mt-2 font-display text-2xl font-semibold text-foreground">
          <AnimatedNumber value={value} decimals={decimals} prefix={prefix} suffix={suffix} />
        </div>
        {(change !== undefined || hint) && (
          <div className="mt-2 flex items-center gap-2 text-xs">
            {change !== undefined && (
              <span className={`inline-flex items-center gap-1 font-medium ${change >= 0 ? "text-[var(--bull)]" : "text-[var(--bear)]"}`}>
                {change >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                {change >= 0 ? "+" : ""}{change.toFixed(2)}%
              </span>
            )}
            {hint && <span className="text-muted-foreground">{hint}</span>}
          </div>
        )}
      </div>
    </GlassCard>
  );
}

export function SectionTitle({ eyebrow, title, desc, right }: { eyebrow?: string; title: string; desc?: string; right?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div>
        {eyebrow && <div className="text-xs uppercase tracking-[0.2em] text-primary font-semibold mb-1">{eyebrow}</div>}
        <h2 className="font-display text-2xl md:text-3xl font-semibold text-foreground">{title}</h2>
        {desc && <p className="text-sm text-muted-foreground mt-1 max-w-2xl">{desc}</p>}
      </div>
      {right}
    </div>
  );
}

export function RiskMeter({ score }: { score: number }) {
  // 0-100, lower is safer
  const clamped = Math.max(0, Math.min(100, score));
  const color =
    clamped < 35 ? "var(--bull)" : clamped < 65 ? "var(--warn)" : "var(--bear)";
  return (
    <div className="space-y-1.5">
      <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: `${clamped}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="h-full rounded-full"
          style={{ background: `linear-gradient(90deg, ${color}, color-mix(in oklab, ${color} 60%, transparent))` }}
        />
      </div>
      <div className="flex justify-between text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
        <span>Low</span>
        <span style={{ color }}>{clamped}/100</span>
        <span>High</span>
      </div>
    </div>
  );
}

export function Pill({ children, tone = "muted" }: { children: ReactNode; tone?: "bull" | "bear" | "warn" | "info" | "muted" | "primary" }) {
  const map: Record<string, string> = {
    bull: "bg-[var(--bull)]/15 text-[var(--bull)] border-[var(--bull)]/30",
    bear: "bg-[var(--bear)]/15 text-[var(--bear)] border-[var(--bear)]/30",
    warn: "bg-[var(--warn)]/15 text-[var(--warn)] border-[var(--warn)]/30",
    info: "bg-[var(--info)]/15 text-[var(--info)] border-[var(--info)]/30",
    primary: "bg-primary/15 text-primary border-primary/30",
    muted: "bg-muted text-muted-foreground border-border",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${map[tone]}`}>
      {children}
    </span>
  );
}
