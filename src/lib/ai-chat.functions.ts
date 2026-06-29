import { createServerFn } from "@tanstack/react-start";
import { generateText } from "ai";
import { z } from "zod";

const Input = z.object({
  symbol: z.string(),
  name: z.string(),
  exchange: z.string(),
  sector: z.string(),
  price: z.number(),
  currency: z.string(),
  pe: z.number().optional(),
  pb: z.number().optional(),
  roe: z.number().optional(),
  marketCap: z.number().optional(),
  about: z.string().optional(),
  messages: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string(),
  })).min(1),
});

export const chatAboutStock = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("Missing LOVABLE_API_KEY");
    const { createLovableAiGatewayProvider } = await import("./ai-gateway.server");
    const gateway = createLovableAiGatewayProvider(key);

    const ctx = `You are Quanta AI, a sharp, concise equity research analyst. Answer questions about the focused stock or general markets, investing, valuation, technicals, macro, peers — anything finance.
Be direct, use bullet points when helpful, include numbers when relevant, and always end with a one-line "Not investment advice" disclaimer only if the user asks for buy/sell guidance.

Current focus stock:
- ${data.name} (${data.exchange}:${data.symbol}) · ${data.sector}
- Price: ${data.currency === "INR" ? "₹" : "$"}${data.price}
- P/E ${data.pe ?? "n/a"} · P/B ${data.pb ?? "n/a"} · ROE ${data.roe ?? "n/a"}%
- Market Cap: ${data.marketCap ?? "n/a"}
- About: ${data.about ?? ""}`;

    try {
      const { text } = await generateText({
        model: gateway("google/gemini-3-flash-preview"),
        system: ctx,
        messages: data.messages,
      });
      return { text };
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      if (msg.includes("429")) throw new Error("Rate limit hit — please wait a moment and retry.");
      if (msg.includes("402")) throw new Error("AI credits exhausted. Add credits in Settings → Plans.");
      throw new Error(msg);
    }
  });
