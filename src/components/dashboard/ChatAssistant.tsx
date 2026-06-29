import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, X, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import type { Company } from "@/lib/mock-data";
import { chatAboutStock } from "@/lib/ai-chat.functions";

type Msg = { role: "user" | "assistant"; content: string };

const SAMPLE_PROMPTS = [
  "Is this stock overvalued?",
  "What are the biggest risks?",
  "Compare with sector peers",
  "Explain RSI and MACD",
];

export function ChatAssistant({ company }: { company: Company }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: "assistant", content: `Hi — I'm Quanta AI. Ask me anything about ${company.name} or markets, valuation, technicals, macro — whatever you're curious about.` },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, typing]);

  useEffect(() => {
    setMsgs([{ role: "assistant", content: `Now focused on ${company.name} (${company.exchange}:${company.symbol}). Ask me anything — valuation, risks, peers, technicals, or general markets.` }]);
  }, [company.symbol]);

  async function send(q: string) {
    const text = q.trim();
    if (!text || typing) return;
    const next: Msg[] = [...msgs, { role: "user", content: text }];
    setMsgs(next);
    setInput("");
    setTyping(true);
    try {
      const history = next.filter((m) => m.role === "user" || m.role === "assistant");
      const { text: reply } = await chatAboutStock({
        data: {
          symbol: company.symbol, name: company.name, exchange: company.exchange,
          sector: company.sector, price: company.price, currency: company.currency,
          pe: company.pe, pb: company.pb, roe: company.roe, marketCap: company.marketCap,
          about: company.about,
          messages: history.map((m) => ({ role: m.role, content: m.content })),
        },
      });
      setMsgs((m) => [...m, { role: "assistant", content: reply }]);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Something went wrong";
      toast.error(msg);
      setMsgs((m) => [...m, { role: "assistant", content: `Sorry — ${msg}` }]);
    } finally {
      setTyping(false);
    }
  }

  return (
    <>
      <motion.button
        onClick={() => setOpen((v) => !v)}
        initial={{ scale: 0, rotate: -90 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 18 }}
        className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-2xl gradient-primary shadow-glow grid place-items-center text-primary-foreground hover:scale-105 active:scale-95 transition-transform"
        aria-label="AI Assistant"
      >
        {open ? <X className="h-5 w-5" /> : <MessageSquare className="h-5 w-5" />}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 220, damping: 22 }}
            className="fixed bottom-24 right-6 z-50 w-[min(380px,calc(100vw-2rem))] h-[min(560px,calc(100vh-8rem))] glass-strong rounded-2xl shadow-elegant flex flex-col overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-border/60 flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg gradient-primary grid place-items-center shadow-glow">
                <Sparkles className="h-4 w-4 text-primary-foreground" />
              </div>
              <div className="flex-1 leading-tight">
                <div className="text-sm font-semibold text-foreground">Quanta AI</div>
                <div className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--bull)] inline-block mr-1 pulse-dot" />
                  Analyzing {company.symbol}
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="h-8 w-8 grid place-items-center rounded-lg hover:bg-accent text-muted-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {msgs.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] text-sm leading-relaxed ${
                    m.role === "user"
                      ? "bg-primary text-primary-foreground rounded-2xl rounded-br-sm px-3.5 py-2.5"
                      : "text-foreground/90 rounded-2xl rounded-bl-sm px-1"
                  }`}>
                    {m.content}
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex items-center gap-1.5 text-muted-foreground px-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-current pulse-dot" />
                  <span className="h-1.5 w-1.5 rounded-full bg-current pulse-dot" style={{ animationDelay: "0.15s" }} />
                  <span className="h-1.5 w-1.5 rounded-full bg-current pulse-dot" style={{ animationDelay: "0.3s" }} />
                </div>
              )}
              <div ref={endRef} />
            </div>

            {msgs.length <= 2 && (
              <div className="px-3 pb-2 flex flex-wrap gap-1.5">
                {SAMPLE_PROMPTS.map((p) => (
                  <button key={p} onClick={() => send(p)} className="text-[11px] px-2.5 py-1 rounded-full border border-border bg-card hover:bg-accent text-muted-foreground transition-colors">
                    {p}
                  </button>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => { e.preventDefault(); send(input); }}
              className="p-3 border-t border-border/60 flex items-center gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Ask about ${company.symbol}...`}
                className="flex-1 bg-secondary/60 border border-border/60 rounded-xl h-10 px-3.5 text-sm placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <button type="submit" disabled={!input.trim()} className="h-10 w-10 rounded-xl gradient-primary grid place-items-center text-primary-foreground disabled:opacity-40 shadow-glow hover:opacity-95 transition">
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
