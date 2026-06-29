import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from "recharts";
import { getQuarterly, getYearly, shareholdingPattern, type Company } from "@/lib/mock-data";
import { GlassCard } from "./primitives";

const tooltipStyle = {
  contentStyle: {
    background: "var(--popover)",
    border: "1px solid var(--border)",
    borderRadius: 12,
    fontSize: 12,
    boxShadow: "var(--shadow-elegant)",
  },
  labelStyle: { color: "var(--muted-foreground)", fontFamily: "var(--font-mono)" },
} as const;

const PIE_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];

function ChartTile({ title, subtitle, children, delay = 0 }: { title: string; subtitle?: string; children: React.ReactNode; delay?: number }) {
  return (
    <GlassCard delay={delay} className="p-5">
      <div className="mb-3">
        <div className="font-display font-semibold text-foreground">{title}</div>
        {subtitle && <div className="text-xs text-muted-foreground mt-0.5">{subtitle}</div>}
      </div>
      <div className="h-56">{children}</div>
    </GlassCard>
  );
}

export function FinancialCharts({ company }: { company: Company }) {
  const yearly = getYearly(company);
  const quarterly = getQuarterly(company);
  const sh = shareholdingPattern(company);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <ChartTile title="Revenue Trend" subtitle="Last 5 fiscal years" delay={0}>
        <ResponsiveContainer>
          <BarChart data={yearly}>
            <defs>
              <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={1} />
                <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.3} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="y" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
            <Tooltip {...tooltipStyle} />
            <Bar dataKey="revenue" fill="url(#rev)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartTile>

      <ChartTile title="Profit (PAT) Trend" subtitle="Net profit, YoY" delay={0.05}>
        <ResponsiveContainer>
          <LineChart data={yearly}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="y" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
            <Tooltip {...tooltipStyle} />
            <Line type="monotone" dataKey="pat" stroke="var(--chart-2)" strokeWidth={2.5} dot={{ r: 4, fill: "var(--chart-2)" }} />
          </LineChart>
        </ResponsiveContainer>
      </ChartTile>

      <ChartTile title="Operating Margin" subtitle="Quarterly trend" delay={0.1}>
        <ResponsiveContainer>
          <LineChart data={quarterly}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="q" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} unit="%" />
            <Tooltip {...tooltipStyle} />
            <Line type="monotone" dataKey="margin" stroke="var(--chart-3)" strokeWidth={2.5} dot={{ r: 4, fill: "var(--chart-3)" }} />
          </LineChart>
        </ResponsiveContainer>
      </ChartTile>

      <ChartTile title="Cash Flow vs Debt" delay={0.15}>
        <ResponsiveContainer>
          <BarChart data={yearly}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="y" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
            <Tooltip {...tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="cashFlow" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="debt" fill="var(--chart-5)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartTile>

      <ChartTile title="Quarterly Results" subtitle="Revenue & profit" delay={0.2}>
        <ResponsiveContainer>
          <BarChart data={quarterly}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="q" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
            <Tooltip {...tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="revenue" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="pat" fill="var(--chart-4)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartTile>

      <ChartTile title="Shareholding Pattern" subtitle="Latest disclosure" delay={0.25}>
        <ResponsiveContainer>
          <PieChart>
            <Pie data={sh} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80} paddingAngle={3} stroke="var(--card)">
              {sh.map((_, i) => (
                <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip {...tooltipStyle} formatter={(v) => `${Number(v)}%`} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
          </PieChart>
        </ResponsiveContainer>
      </ChartTile>
    </div>
  );
}
