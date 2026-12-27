"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  Send,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { useStoreData } from "@/context/StoreDataContext";
import { useCart } from "@/context/CartContext";
import { formatCurrency } from "@/lib/utils";
import type { GroceryProduct } from "@/types";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
  suggestions?: GroceryProduct[];
}

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://assignment10-prb14-server.vercel.app"
).replace(/\/+$/, "");

let assistantMsgCounter = 1;
const nextMsgId = (prefix: string) => `${prefix}-${assistantMsgCounter++}`;

const QUICK_PROMPTS = [
  "Build a weekly healthy shopping list",
  "Suggest fresh dinner meal groceries",
  "Alternative for out-of-stock broccoli",
  "Explain product units and weights",
];

export function AIAssistant() {
  const { products } = useStoreData();
  const { addToCart } = useCart();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeModelLabel, setActiveModelLabel] = useState("Live AI Assistant");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hello. I am the GreenBasket Grocery Assistant. Ask me for weekly pantry lists, meal-based ingredients, unit guides, or in-stock alternatives.",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  const buildSmartReply = (prompt: string): { text: string; suggestions: GroceryProduct[] } => {
    const q = prompt.toLowerCase();
    const inStock = products.filter((p) => p.stock > 0);

    if (q.includes("broccoli") || q.includes("alternative") || q.includes("unavailable")) {
      const greens = inStock.filter(
        (p) =>
          p.category === "Fresh Produce" &&
          !p.name.toLowerCase().includes("broccoli")
      );
      return {
        text: "Young Tender Broccoli Crowns are temporarily out of stock. For similar crisp greens and iron-rich texture, I recommend Baby Spinach & Kale Medley or Heirloom Vine Tomatoes from GreenValley Harvest.",
        suggestions: greens.slice(0, 3),
      };
    }

    if (q.includes("unit") || q.includes("weight") || q.includes("quantity")) {
      return {
        text: "Here is a quick unit guide across GreenBasket stores: Produce packs like 250g Baby Spinach serve 2–3 salads, 500g Avocados contain 3 medium fruits, 1 Litre Milk covers 4 glasses, and 12 pcs Egg cartons suit a 1-week family breakfast.",
        suggestions: inStock.slice(0, 2),
      };
    }

    if (q.includes("meal") || q.includes("dinner") || q.includes("breakfast") || q.includes("cook")) {
      const mealItems = inStock.filter(
        (p) =>
          p.name.includes("Salmon") ||
          p.name.includes("Olive Oil") ||
          p.name.includes("Spinach") ||
          p.name.includes("Tomatoes")
      );
      return {
        text: "For a balanced pan-seared dinner, pair Wild Atlantic Salmon Fillet with First-Press Extra Virgin Olive Oil, Heirloom Vine Tomatoes, and tender leafy greens.",
        suggestions: mealItems.slice(0, 3),
      };
    }

    if (q.includes("week") || q.includes("list") || q.includes("essential") || q.includes("staple")) {
      const weekly = [
        inStock.find((p) => p.category === "Fresh Produce"),
        inStock.find((p) => p.category === "Dairy & Eggs"),
        inStock.find((p) => p.category === "Bakery & Grains"),
        inStock.find((p) => p.category === "Pantry Essentials"),
      ].filter((x): x is GroceryProduct => Boolean(x));

      return {
        text: "Here is a curated weekly essentials basket covering fresh produce, pasture dairy, daily grains, and pantry cooking staples:",
        suggestions: weekly.slice(0, 3),
      };
    }

    const keywordMatches = inStock.filter((p) =>
      `${p.name} ${p.category} ${p.description} ${p.storeName}`
        .toLowerCase()
        .split(/\s+/)
        .some((word) => word.length > 3 && q.includes(word))
    );

    if (keywordMatches.length > 0) {
      return {
        text: `I found ${keywordMatches.length} fresh in-stock matches from our live catalogue tailored to your request:`,
        suggestions: keywordMatches.slice(0, 3),
      };
    }

    return {
      text: "Based on today's fresh stock, here are three top-rated grocery picks available for 45-minute delivery:",
      suggestions: inStock.slice(0, 3),
    };
  };

  const handleSend = async (rawPrompt?: string) => {
    const query = (rawPrompt ?? input).trim();
    if (!query || loading) return;

    const userMsg: ChatMessage = {
      id: nextMsgId("u"),
      role: "user",
      text: query,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!rawPrompt) setInput("");
    setLoading(true);

    try {
      const historyPayload = messages.slice(-6).map((m) => ({
        role: m.role,
        text: m.text,
      }));
      const res = await fetch(`${API_BASE}/api/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: query,
          history: historyPayload,
        }),
      });

      if (!res.ok) throw new Error("Backend AI error");

      const data = (await res.json()) as {
        reply?: string;
        suggestions?: GroceryProduct[];
        meta?: { model?: string; label?: string; switchedFrom?: string };
      };

      if (data.meta?.model) {
        setActiveModelLabel(
          data.meta.switchedFrom
            ? `${data.meta.model} (failover)`
            : data.meta.model
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          id: nextMsgId("a"),
          role: "assistant",
          text: data.reply || "Here are recommended items from our live catalog.",
          suggestions: Array.isArray(data.suggestions) ? data.suggestions : [],
        },
      ]);
    } catch {
      const reply = buildSmartReply(query);
      setMessages((prev) => [
        ...prev,
        {
          id: nextMsgId("a"),
          role: "assistant",
          text: reply.text,
          suggestions: reply.suggestions,
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => {
        scrollRef.current?.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: "smooth",
        });
      }, 60);
    }
  };

  return (
    <>
      {/* Floating Launcher */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open AI Grocery Assistant"
        className="fixed bottom-20 md:bottom-7 right-5 md:right-7 z-40 inline-flex items-center gap-2.5 bg-[#132A17] hover:bg-[#132A17] text-[#FFFFFF] px-4 py-3.5 rounded-full shadow-[0_18px_40px_-10px_rgba(20,25,21,0.45)] transition-colors cursor-pointer"
      >
        <Sparkles size={16} className="text-[#A5BDA2]" />
        <span className="text-xs font-bold tracking-wide hidden sm:inline">
          Grocery Assistant
        </span>
      </button>

      {/* Assistant Drawer */}
      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-24 md:bottom-24 right-4 md:right-7 z-50 w-[360px] max-w-[calc(100vw-2rem)] h-[520px] max-h-[75vh] rounded-[2rem] bg-[#FFFFFF] shadow-[0_32px_80px_-20px_rgba(20,25,21,0.35)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[#132A17] text-[#FFFFFF] px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#132A17] flex items-center justify-center">
                  <Sparkles size={15} className="text-[#A5BDA2]" />
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-tight">
                    GreenBasket Assistant
                  </p>
                  <p className="text-[10px] text-[#9FB0A1]">
                    {activeModelLabel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close assistant"
                className="w-8 h-8 rounded-full bg-[#273B29] flex items-center justify-center text-[#D2DED3] hover:text-[#FFFFFF] cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto px-4 py-4 space-y-4 no-scrollbar"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                      msg.role === "user"
                        ? "bg-[#132A17] text-[#FFFFFF]"
                        : "bg-[#FFFFFF] text-[#0D110D]"
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="w-full space-y-2 mt-2.5">
                      {msg.suggestions.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-2xl bg-[#FFFFFF] p-2.5 flex items-center justify-between gap-2.5"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-[#F2F3EF] shrink-0">
                              <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <Link
                                href={`/shop/${item.id}`}
                                onClick={() => setOpen(false)}
                                className="text-xs font-bold text-[#0D110D] hover:text-[#132A17] line-clamp-1 flex items-center gap-1"
                              >
                                <span className="truncate">{item.name}</span>
                                <ArrowUpRight size={11} className="shrink-0" />
                              </Link>
                              <p className="text-[10px] text-[#646B64]">
                                {item.unit} ·{" "}
                                {formatCurrency(item.discountPrice ?? item.price)}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => addToCart(item, 1)}
                            aria-label={`Add ${item.name} to basket`}
                            className="w-8 h-8 rounded-xl bg-[#0D110D] hover:bg-[#132A17] text-[#FFFFFF] flex items-center justify-center shrink-0 cursor-pointer"
                          >
                            <ShoppingBag size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="bg-[#FFFFFF] rounded-2xl px-4 py-3 inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#132A17] animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#132A17] animate-bounce [animation-delay:0.15s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#132A17] animate-bounce [animation-delay:0.3s]" />
                </div>
              )}
            </div>

            {/* Quick Prompts */}
            <div className="px-4 pb-2 flex gap-1.5 overflow-x-auto no-scrollbar">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="shrink-0 px-3 py-1.5 rounded-full bg-[#FFFFFF] hover:bg-[#F2F3EF] text-[10px] font-semibold text-[#3F463F] transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3 bg-[#FFFFFF] flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask for meal groceries or alternatives..."
                className="flex-1 rounded-full bg-[#FFFFFF] px-4 py-2.5 text-xs text-[#0D110D] placeholder:text-[#7A817A] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Send message"
                className="w-9 h-9 rounded-full bg-[#132A17] hover:bg-[#0D110D] disabled:opacity-45 text-[#FFFFFF] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Send size={14} />
              </button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
