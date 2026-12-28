"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  CornerUpLeft,
  ShoppingBag,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStoreData } from "@/context/StoreDataContext";
import { useCart } from "@/context/CartContext";
import { AssistantAvatarMark } from "@/components/shared/Illustrations";
import { ChatMarkdown } from "@/components/shared/ChatMarkdown";
import { formatCurrency } from "@/lib/utils";
import type { GroceryProduct } from "@/types";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
  suggestions?: GroceryProduct[];
  replyTo?: {
    id: string;
    author: "You" | "GreenBasket AI";
    text: string;
  };
}

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://assignment10-prb14-server.vercel.app"
).replace(/\/+$/, "");

let assistantMsgCounter = 1;
const nextMsgId = (prefix: string) => `${prefix}-${assistantMsgCounter++}`;

const QUICK_PROMPTS_BY_ROLE = {
  admin: [
    "Platform summary right now",
    "Total revenue & active orders",
    "How many subscribers do we have?",
    "Low stock & out of stock count",
  ],
  manager: [
    "Which items are low stock?",
    "My store sales summary",
    "Active orders in my store",
    "Restocking priorities today",
  ],
  customer: [
    "Weekly healthy shopping list",
    "Dinner meal ingredients",
    "Cooking oil comparison",
    "Milk options in stock",
  ],
} as const;

export function AIAssistant() {
  const { user } = useAuth();
  const { products } = useStoreData();
  const { addToCart } = useCart();

  const quickPrompts =
    user?.role === "admin"
      ? QUICK_PROMPTS_BY_ROLE.admin
      : user?.role === "manager"
      ? QUICK_PROMPTS_BY_ROLE.manager
      : QUICK_PROMPTS_BY_ROLE.customer;

  const [open, setOpen] = useState(false);
  const [showGreeting, setShowGreeting] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeModelLabel, setActiveModelLabel] = useState("Live AI Assistant");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hello. I am the GreenBasket Grocery Assistant. Ask me for weekly pantry lists, meal ingredients, brand comparisons, or in-stock alternatives.",
    },
  ]);

  // Telegram-style Reply state
  const [replyTarget, setReplyTarget] = useState<ChatMessage | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    msg: ChatMessage;
  } | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const ctxMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Show proactive greeting dialogue box 2 seconds after landing (once per session)
  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem("gb_ai_greeting_dismissed") === "1";
    } catch {}
    if (dismissed || open) return;

    const timer = setTimeout(() => {
      setShowGreeting(true);
    }, 2000);

    return () => clearTimeout(timer);
  }, [open]);

  const dismissGreeting = () => {
    setShowGreeting(false);
    try {
      sessionStorage.setItem("gb_ai_greeting_dismissed", "1");
    } catch {}
  };

  const openAssistant = () => {
    dismissGreeting();
    setOpen(true);
  };

  useEffect(() => {
    const closeCtx = (e: MouseEvent) => {
      if (ctxMenuRef.current && !ctxMenuRef.current.contains(e.target as Node)) {
        setContextMenu(null);
      }
    };
    const closeEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setContextMenu(null);
        if (replyTarget) {
          setReplyTarget(null);
        } else {
          setOpen(false);
        }
      }
    };
    if (contextMenu) document.addEventListener("click", closeCtx);
    document.addEventListener("keydown", closeEsc);
    return () => {
      document.removeEventListener("click", closeCtx);
      document.removeEventListener("keydown", closeEsc);
    };
  }, [contextMenu, replyTarget]);

  const scrollToBottom = () => {
    setTimeout(() => {
      scrollRef.current?.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }, 60);
  };

  const scrollToMessage = (id: string) => {
    const el = document.getElementById(`gb-chat-msg-${id}`);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    setHighlightedId(id);
    setTimeout(() => setHighlightedId(null), 1500);
  };

  const handleContextMenu = (e: React.MouseEvent, msg: ChatMessage) => {
    e.preventDefault();
    const menuWidth = 156;
    const menuHeight = 52;
    const x =
      e.clientX + menuWidth > window.innerWidth
        ? window.innerWidth - menuWidth - 10
        : e.clientX;
    const y =
      e.clientY + menuHeight > window.innerHeight
        ? window.innerHeight - menuHeight - 10
        : e.clientY;
    setContextMenu({ x, y, msg });
  };

  const handleStartReply = (msg: ChatMessage) => {
    setReplyTarget(msg);
    setContextMenu(null);
    inputRef.current?.focus();
  };

  const buildSmartReply = (prompt: string): { text: string; suggestions: GroceryProduct[] } => {
    const q = prompt.toLowerCase().trim();
    if (/^(hi+|hello+|hey+|hlw|salam|assalam)/.test(q)) {
      return {
        text: "Hello! What are you looking to buy or cook today? Ask me about milk, cooking oil, recipes, or delivery fees.",
        suggestions: [],
      };
    }

    const inStock = products.filter((p) => p.stock > 0);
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
      text: "Could you share a specific grocery item, brand, recipe, or budget so I can find the best matches for you?",
      suggestions: [],
    };
  };

  const handleSend = async (rawPrompt?: string) => {
    const query = (rawPrompt ?? input).trim();
    if (!query || loading) return;

    const userMsg: ChatMessage = {
      id: nextMsgId("u"),
      role: "user",
      text: query,
      ...(replyTarget
        ? {
            replyTo: {
              id: replyTarget.id,
              author: replyTarget.role === "user" ? "You" : "GreenBasket AI",
              text: replyTarget.text,
            },
          }
        : {}),
    };

    const contextualMessage = replyTarget
      ? `[Replying to "${replyTarget.text.slice(0, 140)}"] ${query}`
      : query;

    setMessages((prev) => [...prev, userMsg]);
    if (!rawPrompt) setInput("");
    setReplyTarget(null);
    setLoading(true);
    scrollToBottom();

    try {
      const historyPayload = messages.slice(-4).map((m) => ({
        role: m.role,
        text: m.text.slice(0, 360),
      }));
      const token =
        typeof window !== "undefined" ? localStorage.getItem("gb_api_token") : null;
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch(`${API_BASE}/api/ai/chat`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          message: contextualMessage,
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
      scrollToBottom();
    }
  };

  return (
    <>
      {/* Proactive 2-Second Greeting Dialogue Box */}
      <AnimatePresence>
        {showGreeting && !open && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-[152px] md:bottom-[104px] right-5 md:right-7 z-40 w-[305px] sm:w-[335px] max-w-[calc(100vw-2.5rem)]"
          >
            <div className="relative rounded-[22px] bg-card text-ink border border-border-subtle shadow-[0_24px_60px_-16px_rgba(0,0,0,0.65)] p-5">
              <div className="flex items-center justify-between gap-3 mb-2.5">
                <div className="flex items-center gap-2">
                  <AssistantAvatarMark className="w-6 h-6 shrink-0" dark />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-lime">
                    GreenBasket AI
                  </span>
                </div>
                <button
                  type="button"
                  onClick={dismissGreeting}
                  aria-label="Dismiss greeting"
                  className="w-7 h-7 rounded-full flex items-center justify-center text-mute hover:text-ink hover:bg-bg transition-colors cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>

              <button
                type="button"
                onClick={openAssistant}
                className="text-left block w-full cursor-pointer group space-y-1.5"
              >
                <p className="text-[15px] font-semibold text-ink leading-snug group-hover:text-lime transition-colors">
                  Looking for something fresh today?
                </p>
                <p className="text-xs text-mute leading-relaxed">
                  Ask me for meal ideas, weekly lists, or the best deals in stock right now.
                </p>
              </button>

              {/* Dialogue tail centered neatly above the launcher */}
              <span
                aria-hidden="true"
                className="absolute -bottom-2 right-[23px] w-4 h-4 bg-card border-r border-b border-border-subtle rotate-45"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Assistant Launcher with Crisp High-Contrast Mark (no live dot) */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.94 }}
        onClick={openAssistant}
        aria-label="Open AI Grocery Assistant"
        className="fixed bottom-20 md:bottom-7 right-5 md:right-7 z-40 w-[60px] h-[60px] rounded-full bg-green hover:bg-green-dark text-white ring-2 ring-lime/55 shadow-[0_14px_34px_-6px_rgba(20,101,63,0.65)] flex items-center justify-center transition-all cursor-pointer"
      >
        <AssistantAvatarMark className="w-9 h-9" dark />
      </motion.button>

      {/* Dim Backdrop Overlay */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => {
              setOpen(false);
              setContextMenu(null);
            }}
            className="fixed inset-0 bg-black/30 z-[1998]"
          />
        )}
      </AnimatePresence>

      {/* Full-Height Right Sliding Chat Sidebar (Exact Cybo4 Architecture) */}
      <aside
        aria-label="GreenBasket AI Chat Sidebar"
        className={`fixed top-0 right-0 z-[1999] w-full sm:w-[470px] lg:w-[540px] h-[100dvh] flex flex-col p-4 box-border bg-transparent transition-transform duration-[350ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
          open ? "translate-x-0" : "translate-x-full pointer-events-none"
        }`}
      >
        {/* Detached Pill Header */}
        <div className="flex items-center justify-between px-5 py-3.5 rounded-full bg-[#1C2F1C] shadow-[0_14px_34px_-10px_rgba(20,36,20,0.42)] mb-3">
          <div className="flex items-center gap-3 min-w-0">
            <AssistantAvatarMark className="w-8 h-8 shrink-0" dark />
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2 text-[#F9FAF4] text-sm font-semibold tracking-tight leading-none">
                <span>GreenBasket</span>
                <span className="text-[9px] font-bold uppercase tracking-[0.14em] px-2 py-0.5 rounded-full bg-[#b8f26a]/20 text-[#b8f26a]">
                  {user?.role === "admin"
                    ? "Admin Copilot"
                    : user?.role === "manager"
                    ? "Store Copilot"
                    : "Shopping AI"}
                </span>
              </div>
              <span className="text-[10px] text-[#C6D1C3] mt-1 truncate">
                {activeModelLabel}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setContextMenu(null);
            }}
            aria-label="Close chat"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#F9FAF4]/75 hover:bg-white/10 hover:text-[#FFFFFF] transition-colors cursor-pointer"
          >
            <X size={18} strokeWidth={1.8} />
          </button>
        </div>

        {/* Crisp Ivory Frosted Messages Container (rounded top corners) */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-3.5 bg-[#F9FAF4]/96 backdrop-blur-2xl rounded-t-[24px] shadow-[0_24px_60px_-20px_rgba(20,36,20,0.28)] no-scrollbar"
        >
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            const isHighlighted = highlightedId === msg.id;

            return (
              <div
                key={msg.id}
                id={`gb-chat-msg-${msg.id}`}
                onContextMenu={(e) => handleContextMenu(e, msg)}
                className={`flex flex-col gap-2 ${
                  isUser ? "items-end" : "items-start"
                }`}
              >
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: [0.34, 1.56, 0.64, 1] }}
                  className={`max-w-[87%] px-4 py-3 text-[13.5px] leading-[1.55] transition-colors duration-300 ${
                    isHighlighted
                      ? "bg-[#C9DC73]/45 text-[#0D110D] shadow-sm"
                      : isUser
                      ? "bg-[#1C2F1C] text-[#F9FAF4] rounded-[18px_18px_4px_18px] shadow-[0_8px_20px_-10px_rgba(20,36,20,0.35)]"
                      : "bg-[#FFFFFF] text-[#222822] rounded-[4px_18px_18px_18px] shadow-[0_6px_22px_-12px_rgba(20,36,20,0.16)]"
                  }`}
                >
                  {msg.replyTo && (
                    <button
                      type="button"
                      onClick={() => scrollToMessage(msg.replyTo!.id)}
                      className={`w-full text-left border-l-[3px] rounded-r-md px-2.5 py-1.5 mb-2 text-[11.5px] transition-colors cursor-pointer ${
                        isUser
                          ? "border-[#C9DC73] bg-white/10 hover:bg-white/16"
                          : "border-[#1C2F1C] bg-[#F4F6EE] hover:bg-[#EAEFE4]"
                      }`}
                    >
                      <div
                        className={`font-semibold mb-0.5 ${
                          isUser ? "text-[#C9DC73]" : "text-[#1C2F1C]"
                        }`}
                      >
                        {msg.replyTo.author}
                      </div>
                      <div
                        className={`truncate max-w-[340px] ${
                          isUser ? "text-[#F9FAF4]/80" : "text-[#646B64]"
                        }`}
                      >
                        {msg.replyTo.text}
                      </div>
                    </button>
                  )}

                  {isUser ? (
                    <span className="whitespace-pre-wrap break-words">{msg.text}</span>
                  ) : (
                    <ChatMarkdown content={msg.text} />
                  )}
                </motion.div>

                {/* Live Product Suggestion Cards */}
                {msg.suggestions && msg.suggestions.length > 0 && (
                  <div className="w-[92%] space-y-2">
                    {msg.suggestions.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl bg-[#FFFFFF] hover:bg-[#FDFDFB] transition-all p-2.5 flex items-center justify-between gap-2.5 shadow-[0_6px_20px_-12px_rgba(20,36,20,0.18)]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-[#F4F6EE] shrink-0">
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/shop/${item.id}`}
                              onClick={() => setOpen(false)}
                              className="text-xs font-semibold text-[#0D110D] hover:text-[#1C2F1C] line-clamp-1 flex items-center gap-1 transition-colors"
                            >
                              <span className="truncate">{item.name}</span>
                              <ArrowUpRight size={11} className="shrink-0 text-[#646B64]" />
                            </Link>
                            <p className="text-[11px] text-[#646B64] font-mono-tabular mt-0.5">
                              {item.unit} · {formatCurrency(item.discountPrice ?? item.price)}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => addToCart(item, 1)}
                          aria-label={`Add ${item.name} to basket`}
                          className="w-8 h-8 rounded-full bg-[#1C2F1C] hover:bg-[#0D110D] text-[#F9FAF4] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                        >
                          <ShoppingBag size={13} />
                        </button>
                      </div>
                    ))}

                    {msg.suggestions.length >= 2 && (
                      <button
                        type="button"
                        onClick={() => {
                          msg.suggestions?.forEach((item) => addToCart(item, 1));
                        }}
                        className="w-full py-2.5 rounded-full bg-[#1C2F1C]/8 hover:bg-[#1C2F1C] text-[#1C2F1C] hover:text-[#F9FAF4] text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        Add all {msg.suggestions.length} items to basket
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {loading && (
            <div className="self-start flex gap-1.5 px-4 py-3.5 bg-[#FFFFFF] rounded-[18px_18px_18px_4px] shadow-[0_6px_20px_-12px_rgba(20,36,20,0.16)]">
              <span className="w-[7px] h-[7px] rounded-full bg-[#1C2F1C]/65 animate-bounce" />
              <span className="w-[7px] h-[7px] rounded-full bg-[#1C2F1C]/65 animate-bounce [animation-delay:0.16s]" />
              <span className="w-[7px] h-[7px] rounded-full bg-[#1C2F1C]/65 animate-bounce [animation-delay:0.32s]" />
            </div>
          )}
        </div>

        {/* Telegram-Style Quote Reply Bar */}
        <div
          className={`bg-[#FFFFFF] border-l-[3px] border-[#1C2F1C] px-4 flex items-center justify-between overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
            replyTarget ? "max-h-20 opacity-100 py-2.5" : "max-h-0 opacity-0 py-0"
          }`}
        >
          <div className="min-w-0 pr-3">
            <div className="text-[11px] font-semibold text-[#1C2F1C]">
              Reply to {replyTarget?.role === "user" ? "You" : "GreenBasket AI"}
            </div>
            <div className="text-xs text-[#646B64] truncate max-w-[390px]">
              {replyTarget?.text}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setReplyTarget(null)}
            aria-label="Cancel reply"
            className="text-[#646B64] hover:text-[#0D110D] cursor-pointer shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        {/* Quick Prompts Row */}
        <div className="bg-[#F9FAF4]/96 backdrop-blur-2xl px-4 pt-2.5 flex gap-1.5 overflow-x-auto no-scrollbar border-t border-[#E9EDE3]">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => void handleSend(prompt)}
              className="shrink-0 px-3 py-1.5 rounded-full bg-[#FFFFFF] hover:bg-[#1C2F1C] text-[10.5px] font-medium text-[#3F463F] hover:text-[#F9FAF4] shadow-[0_2px_10px_-6px_rgba(20,36,20,0.2)] transition-colors cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Bottom Input Wrap (rounded bottom corners) */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSend();
          }}
          className="px-4 pt-3 pb-4 flex items-center gap-2.5 bg-[#F9FAF4]/96 backdrop-blur-2xl rounded-b-[24px] shadow-[0_24px_50px_-20px_rgba(20,36,20,0.28)]"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about groceries..."
            className="flex-1 rounded-full bg-[#FFFFFF] px-5 py-2.5 text-[13.5px] text-[#0D110D] placeholder:text-[#7A817A] shadow-[0_2px_12px_-6px_rgba(20,36,20,0.16)] focus:outline-none focus:ring-2 focus:ring-[#1C2F1C]/20 transition-all"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            aria-label="Send message"
            className="w-[42px] h-[42px] rounded-full bg-[#1C2F1C] hover:bg-[#0D110D] disabled:opacity-40 text-[#F9FAF4] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <ArrowRight size={17} />
          </button>
        </form>
      </aside>

      {/* Right-Click Telegram Context Menu */}
      <AnimatePresence>
        {contextMenu && (
          <motion.div
            ref={ctxMenuRef}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.14 }}
            style={{ left: contextMenu.x, top: contextMenu.y }}
            className="fixed z-[2000] min-w-[152px] rounded-xl bg-[#FFFFFF] shadow-[0_14px_38px_-8px_rgba(20,36,20,0.3)] py-1.5"
          >
            <button
              type="button"
              onClick={() => handleStartReply(contextMenu.msg)}
              className="w-full px-4 py-2.5 text-left text-xs font-medium text-[#0D110D] hover:bg-[#F4F6EE] flex items-center gap-2.5 cursor-pointer transition-colors"
            >
              <CornerUpLeft size={14} className="text-[#1C2F1C]" />
              <span>Reply</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
