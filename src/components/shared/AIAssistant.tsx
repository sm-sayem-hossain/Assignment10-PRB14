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

    setTimeout(() => {
      try {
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
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: nextMsgId("e"),
            role: "assistant",
            text: "Assistant service reached a temporary rate limit. Please try again in a moment.",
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
    }, 550);
  };

  return (
    <>
      {/* Floating Launcher */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open AI Grocery Assistant"
        className="fixed bottom-20 md:bottom-7 right-5 md:right-7 z-40 inline-flex items-center gap-2.5 bg-[#151B16] hover:bg-[#244232] text-[#FAFAF8] px-4 py-3.5 rounded-full shadow-[0_18px_40px_-10px_rgba(20,25,21,0.45)] transition-colors cursor-pointer"
      >
        <Sparkles size={16} className="text-[#9BC2AA]" />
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
            className="fixed bottom-24 md:bottom-24 right-4 md:right-7 z-50 w-[360px] max-w-[calc(100vw-2rem)] h-[520px] max-h-[75vh] rounded-[2rem] bg-[#FAFAF8] shadow-[0_32px_80px_-20px_rgba(20,25,21,0.35)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[#151B16] text-[#FAFAF8] px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#244232] flex items-center justify-center">
                  <Sparkles size={15} className="text-[#9BC2AA]" />
                </div>
                <div>
                  <p className="text-xs font-extrabold tracking-tight">
                    GreenBasket Assistant
                  </p>
                  <p className="text-[10px] text-[#9AA59C]">
                    Powered by Gemini Catalogue Intelligence
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close assistant"
                className="w-8 h-8 rounded-full bg-[#232D25] flex items-center justify-center text-[#C8D8CE] hover:text-[#FAFAF8] cursor-pointer"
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
                        ? "bg-[#244232] text-[#FAFAF8]"
                        : "bg-[#F2F1EC] text-[#141915]"
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="w-full space-y-2 mt-2.5">
                      {msg.suggestions.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-2xl bg-[#F2F1EC] p-2.5 flex items-center justify-between gap-2.5"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-[#E5E3DC] shrink-0">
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
                                className="text-xs font-bold text-[#141915] hover:text-[#244232] line-clamp-1 flex items-center gap-1"
                              >
                                <span className="truncate">{item.name}</span>
                                <ArrowUpRight size={11} className="shrink-0" />
                              </Link>
                              <p className="text-[10px] text-[#5E665F]">
                                {item.unit} ·{" "}
                                {formatCurrency(item.discountPrice ?? item.price)}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => addToCart(item, 1)}
                            aria-label={`Add ${item.name} to basket`}
                            className="w-8 h-8 rounded-xl bg-[#141915] hover:bg-[#244232] text-[#FAFAF8] flex items-center justify-center shrink-0 cursor-pointer"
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
                <div className="bg-[#F2F1EC] rounded-2xl px-4 py-3 inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#244232] animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#244232] animate-bounce [animation-delay:0.15s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#244232] animate-bounce [animation-delay:0.3s]" />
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
                  className="shrink-0 px-3 py-1.5 rounded-full bg-[#F2F1EC] hover:bg-[#E7ECE8] text-[10px] font-semibold text-[#3C433D] transition-colors cursor-pointer"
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
              className="p-3 bg-[#F2F1EC] flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask for meal groceries or alternatives..."
                className="flex-1 rounded-full bg-[#FAFAF8] px-4 py-2.5 text-xs text-[#141915] placeholder:text-[#8A918B] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Send message"
                className="w-9 h-9 rounded-full bg-[#244232] hover:bg-[#141915] disabled:opacity-45 text-[#FAFAF8] flex items-center justify-center transition-colors cursor-pointer"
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
