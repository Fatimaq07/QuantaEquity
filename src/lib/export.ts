import jsPDF from "jspdf";
import type { Company } from "./mock-data";
import { aiInsights, getFinancials, peers, risks, swot, valuation } from "./mock-data";

export function downloadResearchPdf(company: Company) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 48;
  let y = M;

  const ensure = (need: number) => {
    if (y + need > H - M) { doc.addPage(); y = M; }
  };

  const hr = () => {
    ensure(14);
    doc.setDrawColor(220);
    doc.line(M, y, W - M, y);
    y += 14;
  };

  const h1 = (s: string) => {
    ensure(28);
    doc.setFont("helvetica", "bold"); doc.setFontSize(20); doc.setTextColor(20);
    doc.text(s, M, y); y += 24;
  };
  const h2 = (s: string) => {
    ensure(22);
    doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.setTextColor(40, 90, 200);
    doc.text(s, M, y); y += 16;
    doc.setTextColor(20);
  };
  const p = (s: string, size = 10) => {
    doc.setFont("helvetica", "normal"); doc.setFontSize(size); doc.setTextColor(50);
    const lines = doc.splitTextToSize(s, W - M * 2);
    for (const l of lines) { ensure(size + 4); doc.text(l, M, y); y += size + 4; }
  };
  const bullets = (items: string[]) => {
    doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(50);
    for (const it of items) {
      const lines = doc.splitTextToSize(`•  ${it}`, W - M * 2 - 12);
      for (const l of lines) { ensure(14); doc.text(l, M + 8, y); y += 13; }
    }
    y += 4;
  };
  const kv = (rows: [string, string][]) => {
    doc.setFontSize(10);
    const colW = (W - M * 2) / 2;
    for (let i = 0; i < rows.length; i += 2) {
      ensure(16);
      const [k1, v1] = rows[i];
      doc.setTextColor(120); doc.setFont("helvetica", "normal"); doc.text(k1, M, y);
      doc.setTextColor(20); doc.setFont("helvetica", "bold"); doc.text(v1, M + 130, y);
      if (rows[i + 1]) {
        const [k2, v2] = rows[i + 1];
        doc.setTextColor(120); doc.setFont("helvetica", "normal"); doc.text(k2, M + colW, y);
        doc.setTextColor(20); doc.setFont("helvetica", "bold"); doc.text(v2, M + colW + 130, y);
      }
      y += 16;
    }
    y += 6;
  };

  // Header band
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, W, 70, "F");
  doc.setTextColor(255); doc.setFont("helvetica", "bold"); doc.setFontSize(18);
  doc.text("QuantaEquity", M, 32);
  doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(200);
  doc.text("AI Equity Research Terminal", M, 48);
  doc.setFontSize(9);
  doc.text(new Date().toLocaleString(), W - M, 32, { align: "right" });
  doc.text(`${company.exchange}:${company.symbol}`, W - M, 48, { align: "right" });
  y = 96;

  // Title
  h1(`${company.name}  (${company.exchange}:${company.symbol})`);
  doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(110);
  doc.text(`${company.sector} · ${company.industry}`, M, y); y += 18;

  const cur = company.currency === "INR" ? "₹" : "$";
  kv([
    ["Last Price", `${cur}${company.price.toFixed(2)}`],
    ["Change", `${company.change >= 0 ? "+" : ""}${company.change.toFixed(2)} (${company.changePct.toFixed(2)}%)`],
    ["Market Cap", `${cur}${company.marketCap.toLocaleString()}${company.currency === "INR" ? " Cr" : "B"}`],
    ["52W Range", `${cur}${company.yearLow.toFixed(2)}  –  ${cur}${company.yearHigh.toFixed(2)}`],
    ["P/E", company.pe.toFixed(2)],
    ["P/B", company.pb.toFixed(2)],
    ["ROE", `${company.roe.toFixed(2)}%`],
    ["ROCE", `${company.roce.toFixed(2)}%`],
    ["Div Yield", `${company.divYield.toFixed(2)}%`],
    ["Beta", company.beta.toFixed(2)],
  ]);

  hr();
  h2("Business Overview");
  p(company.about);

  // AI Verdict
  const ai = aiInsights(company);
  h2("AI Verdict");
  kv([
    ["Rating", ai.rating],
    ["Confidence", `${ai.confidence}%`],
    ["Target Price", `${cur}${ai.targetPrice.toFixed(2)}`],
    ["Upside", `${valuation(company).upside.toFixed(2)}%`],
  ]);
  p(ai.summary);

  h2("Growth Drivers"); bullets(ai.growthDrivers);
  h2("Moat"); p(ai.moat);
  h2("Management"); p(ai.management);

  // Financials
  const f = getFinancials(company);
  h2("Financial Snapshot (TTM)");
  kv([
    ["Revenue", `${cur}${f.revenue.toLocaleString()}`],
    ["EBITDA", `${cur}${f.ebitda.toLocaleString()}`],
    ["PAT", `${cur}${f.pat.toLocaleString()}`],
    ["EPS", `${cur}${f.eps.toFixed(2)}`],
    ["Cash Flow", `${cur}${f.cashFlow.toLocaleString()}`],
    ["Debt", `${cur}${f.debt.toLocaleString()}`],
    ["EBITDA Margin", `${f.ebitdaMargin.toFixed(2)}%`],
    ["PAT Margin", `${f.patMargin.toFixed(2)}%`],
    ["Revenue Growth", `${f.revenueGrowth.toFixed(2)}%`],
    ["PAT Growth", `${f.patGrowth.toFixed(2)}%`],
  ]);

  // SWOT
  const s = swot(company);
  h2("SWOT Analysis");
  doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.text("Strengths", M, y); y += 13; bullets(s.strengths);
  doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.text("Weaknesses", M, y); y += 13; bullets(s.weaknesses);
  doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.text("Opportunities", M, y); y += 13; bullets(s.opportunities);
  doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.text("Threats", M, y); y += 13; bullets(s.threats);

  // Risks
  h2("Risk Analysis");
  bullets(risks(company).map((r) => `${r.name} — score ${r.score}/100. ${r.note}`));

  // Valuation
  const v = valuation(company);
  h2("Valuation");
  kv([
    ["Current Price", `${cur}${v.current.toFixed(2)}`],
    ["Fair Value", `${cur}${v.fair.toFixed(2)}`],
    ["Intrinsic Value", `${cur}${v.intrinsic.toFixed(2)}`],
    ["Upside", `${v.upside.toFixed(2)}%`],
    ["Margin of Safety", `${v.marginOfSafety.toFixed(2)}%`],
  ]);

  // Peers
  h2("Peer Comparison");
  doc.setFontSize(9); doc.setTextColor(120);
  doc.text("Symbol", M, y); doc.text("P/E", M + 200, y); doc.text("ROE", M + 260, y); doc.text("Market Cap", M + 320, y);
  y += 12;
  doc.setTextColor(20);
  for (const pe of [company, ...peers(company)]) {
    ensure(14);
    doc.setFont("helvetica", "bold"); doc.text(`${pe.symbol}`, M, y);
    doc.setFont("helvetica", "normal"); doc.text(pe.name.slice(0, 22), M + 50, y);
    doc.text(pe.pe.toFixed(1), M + 200, y);
    doc.text(`${pe.roe.toFixed(1)}%`, M + 260, y);
    const cc = pe.currency === "INR" ? "₹" : "$";
    doc.text(`${cc}${pe.marketCap.toLocaleString()}${pe.currency === "INR" ? " Cr" : "B"}`, M + 320, y);
    y += 14;
  }

  // Footer on each page
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(140);
    doc.text("QuantaEquity Research · Not investment advice. For research & education only.", M, H - 20);
    doc.text(`Page ${i} / ${pages}`, W - M, H - 20, { align: "right" });
  }

  doc.save(`${company.symbol}-research-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function downloadCsv(company: Company) {
  const f = getFinancials(company);
  const v = valuation(company);
  const rows: [string, string | number][] = [
    ["Symbol", company.symbol], ["Name", company.name], ["Exchange", company.exchange],
    ["Price", company.price], ["Change", company.change], ["Change %", company.changePct],
    ["Market Cap", company.marketCap], ["P/E", company.pe], ["P/B", company.pb],
    ["ROE", company.roe], ["ROCE", company.roce], ["Div Yield", company.divYield], ["Beta", company.beta],
    ["52W High", company.yearHigh], ["52W Low", company.yearLow],
    ["Revenue (TTM)", f.revenue], ["EBITDA", f.ebitda], ["PAT", f.pat], ["EPS", f.eps],
    ["Cash Flow", f.cashFlow], ["Debt", f.debt], ["Net Worth", f.netWorth],
    ["Fair Value", v.fair], ["Intrinsic Value", v.intrinsic], ["Upside %", v.upside],
  ];
  const csv = "Metric,Value\n" + rows.map(([k, v]) => `"${k}","${v}"`).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `${company.symbol}-snapshot-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
