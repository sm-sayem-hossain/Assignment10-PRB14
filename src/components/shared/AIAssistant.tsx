"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  CornerUpLeft,
  PanelRightClose,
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

  const sessionKey = user
    ? `${user.role}:${user.email || user.id}`
    : "guest";

  const getWelcomeMessage = (role?: string): ChatMessage => {
    if (role === "admin") {
      return {
        id: "welcome",
        role: "assistant",
        text: "Welcome back, Admin. Ask me for platform revenue, order metrics, store health, or subscriber counts.",
      };
    }
    if (role === "manager") {
      return {
        id: "welcome",
        role: "assistant",
        text: "Welcome back, Store Manager. Ask me about your store inventory, low-stock alerts, or pending orders.",
      };
    }
    return {
      id: "welcome",
      role: "assistant",
      text: "Hello. I am the GreenBasket Grocery Assistant. Ask me for weekly pantry lists, meal ingredients, brand comparisons, or in-stock alternatives.",
    };
  };

  const [open, setOpen] = useState(false);
  const [showGreeting, setShowGreeting] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    getWelcomeMessage(user?.role),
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
  const abortRef = useRef<AbortController | null>(null);
  const prevSessionKeyRef = useRef<string>(sessionKey);
  const currentSessionKeyRef = useRef<string>(sessionKey);

  // Strictly isolate chat history when logging out or switching accounts
  useEffect(() => {
    currentSessionKeyRef.current = sessionKey;
    if (prevSessionKeyRef.current === sessionKey) return;
    prevSessionKeyRef.current = sessionKey;

    abortRef.current?.abort();
    abortRef.current = null;

    setMessages([getWelcomeMessage(user?.role)]);
    setInput("");
    setReplyTarget(null);
    setContextMenu(null);
    setHighlightedId(null);
    setLoading(false);
    setShowGreeting(false);
    setOpen(false);
  }, [sessionKey, user?.role]);

  useEffect(() => {
    const html = document.documentElement;
    if (open) {
      html.classList.add("gb-ai-open");
      if (window.innerWidth < 1024) {
        document.body.style.overflow = "hidden";
      }
    } else {
      html.classList.remove("gb-ai-open");
      document.body.style.overflow = "";
    }
    return () => {
      html.classList.remove("gb-ai-open");
      document.body.style.overflow = "";
    };
  }, [open]);

  // Proactive 2-second greeting config: never shown for admins
  const greetingConfig =
    user?.role === "admin"
      ? null
      : user?.role === "manager"
      ? {
          label: "Store Copilot",
          title: "Need a hand with your store today?",
          body: "Check low-stock items, pending orders, or get quick restock summaries.",
        }
      : user?.role === "customer"
      ? {
          label: "Shopping Assistant",
          title: "Ready to fill your basket?",
          body: "Ask me for meal ideas, weekly lists, or fresh deals in stock right now.",
        }
      : {
          label: "GreenBasket AI",
          title: "Looking for something fresh today?",
          body: "Explore farm-fresh picks, compare prices, or ask for quick recipe ingredients.",
        };

  const isAdmin = user?.role === "admin";
  const greetingDismissKey = `gb_ai_greeting_dismissed:${sessionKey}`;

  // Show proactive greeting dialogue box 2 seconds after landing (once per account session, never for admin)
  useEffect(() => {
    if (isAdmin || open) return;

    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem(greetingDismissKey) === "1";
    } catch {}
    if (dismissed) return;

    const timer = setTimeout(() => {
      setShowGreeting(true);
    }, 2000);

    return () => clearTimeout(timer);
  }, [open, greetingDismissKey, isAdmin]);

  const dismissGreeting = () => {
    setShowGreeting(false);
    try {
      sessionStorage.setItem(greetingDismissKey, "1");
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

    const requestSessionKey = currentSessionKeyRef.current;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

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
        signal: controller.signal,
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

      if (currentSessionKeyRef.current !== requestSessionKey) return;

      setMessages((prev) => [
        ...prev,
        {
          id: nextMsgId("a"),
          role: "assistant",
          text: data.reply || "Here are recommended items from our live catalog.",
          suggestions: Array.isArray(data.suggestions) ? data.suggestions : [],
        },
      ]);
    } catch (err) {
      if (
        (err instanceof DOMException && err.name === "AbortError") ||
        currentSessionKeyRef.current !== requestSessionKey
      ) {
        return;
      }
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
      if (currentSessionKeyRef.current === requestSessionKey) {
        setLoading(false);
        scrollToBottom();
      }
    }
  };

  return (
    <>
      {/* Proactive 2-Second Greeting Dialogue Box (guest, customer & seller only — never admin) */}
      <AnimatePresence>
        {showGreeting && !open && greetingConfig && (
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
                    {greetingConfig.label}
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
                  {greetingConfig.title}
                </p>
                <p className="text-xs text-mute leading-relaxed">
                  {greetingConfig.body}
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

      {/* Floating Assistant Launcher (hidden while docked right panel is open) */}
      {!open && (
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
      )}

      {/* Dim Backdrop Overlay — mobile/tablet only; desktop pushes content cleanly */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => {
              setOpen(false);
              setContextMenu(null);
            }}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs z-[1998] lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Docked Full-Height Seamless Dark-Mode Right Panel */}
      <aside
        aria-label="GreenBasket AI Right Panel"
        className={`fixed top-0 right-0 z-[1999] w-full sm:w-[400px] h-[100dvh] flex flex-col box-border bg-bg shadow-[-16px_0_48px_-24px_rgba(0,0,0,0.55)] transition-transform duration-[320ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
          open ? "translate-x-0" : "translate-x-full pointer-events-none"
        }`}
      >
        {/* Minimal Seamless Header */}
        <div className="flex items-center justify-between px-4 pt-4 pb-3 bg-bg">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-green flex items-center justify-center shrink-0">
              <AssistantAvatarMark className="w-6 h-6" dark />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[15px] font-semibold tracking-tight text-ink leading-tight truncate">
                GreenBasket
              </span>
              <span className="text-xs text-lime/85 leading-tight mt-0.5 truncate">
                {user?.role === "admin"
                  ? "Admin Copilot"
                  : user?.role === "manager"
                  ? "Store Copilot"
                  : "Shopping Assistant"}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setContextMenu(null);
            }}
            aria-label="Collapse chat panel"
            title="Collapse panel"
            className="p-1.5 text-mute hover:text-lime transition-colors cursor-pointer shrink-0"
          >
            <PanelRightClose size={22} strokeWidth={1.8} />
          </button>
        </div>

        {/* Dark-Mode Messages Container */}
        <div
          ref={scrollRef}
          data-lenis-prevent
          className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3.5 bg-bg no-scrollbar"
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
                  transition={{ duration: 0.28, ease: [0.34, 1.56, 0.64, 1] }}
                  className={`max-w-[89%] px-4 py-3 text-[13px] leading-[1.55] transition-colors duration-300 ${
                    isHighlighted
                      ? "bg-lime/25 text-white ring-1 ring-lime/50 rounded-2xl"
                      : isUser
                      ? "bg-green text-white rounded-[18px_18px_4px_18px]"
                      : "bg-card text-ink rounded-[4px_18px_18px_18px]"
                  }`}
                >
                  {msg.replyTo && (
                    <button
                      type="button"
                      onClick={() => scrollToMessage(msg.replyTo!.id)}
                      className={`w-full text-left border-l-[3px] rounded-r-md px-2.5 py-1.5 mb-2 text-[11px] transition-colors cursor-pointer ${
                        isUser
                          ? "border-lime bg-white/10 hover:bg-white/15"
                          : "border-lime bg-bg hover:bg-green/15"
                      }`}
                    >
                      <div className="font-semibold mb-0.5 text-lime">
                        {msg.replyTo.author}
                      </div>
                      <div className="truncate max-w-[300px] text-white/75">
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
                        className="rounded-2xl bg-card hover:bg-green/15 transition-all p-2.5 flex items-center justify-between gap-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-bg shrink-0">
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
                              onClick={() => {
                                if (window.innerWidth < 1024) setOpen(false);
                              }}
                              className="text-xs font-semibold text-ink hover:text-lime line-clamp-1 flex items-center gap-1 transition-colors"
                            >
                              <span className="truncate">{item.name}</span>
                              <ArrowUpRight size={11} className="shrink-0 text-mute" />
                            </Link>
                            <p className="text-[11px] text-lime font-mono-tabular mt-0.5">
                              {item.unit} · {formatCurrency(item.discountPrice ?? item.price)}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => addToCart(item, 1)}
                          aria-label={`Add ${item.name} to basket`}
                          className="w-8 h-8 rounded-full bg-green hover:bg-green-dark text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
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
                        className="w-full py-2.5 rounded-full bg-green/25 hover:bg-green text-lime hover:text-white text-[11px] font-semibold transition-colors cursor-pointer"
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
            <div className="self-start flex gap-1.5 px-4 py-3.5 bg-card rounded-[18px_18px_18px_4px]">
              <span className="w-[7px] h-[7px] rounded-full bg-lime animate-bounce" />
              <span className="w-[7px] h-[7px] rounded-full bg-lime animate-bounce [animation-delay:0.16s]" />
              <span className="w-[7px] h-[7px] rounded-full bg-lime animate-bounce [animation-delay:0.32s]" />
            </div>
          )}
        </div>

        {/* Telegram-Style Quote Reply Bar */}
        <div
          className={`bg-bg border-l-[3px] border-lime mx-4 pl-3 pr-2 flex items-center justify-between overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
            replyTarget ? "max-h-20 opacity-100 py-2" : "max-h-0 opacity-0 py-0"
          }`}
        >
          <div className="min-w-0 pr-3">
            <div className="text-[11px] font-semibold text-lime">
              Reply to {replyTarget?.role === "user" ? "You" : "GreenBasket AI"}
            </div>
            <div className="text-xs text-mute truncate max-w-[320px]">
              {replyTarget?.text}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setReplyTarget(null)}
            aria-label="Cancel reply"
            className="text-mute hover:text-ink cursor-pointer shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        {/* Quick Prompts Row (seamless, borderless) */}
        <div className="bg-bg px-4 pt-2 flex gap-1.5 overflow-x-auto no-scrollbar">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => void handleSend(prompt)}
              className="shrink-0 px-3 py-1.5 rounded-full bg-card hover:bg-green text-[10.5px] font-medium text-ink/85 hover:text-white transition-colors cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Bottom Input Wrap (seamless, borderless) */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSend();
          }}
          className="px-4 pt-2.5 pb-4 flex items-center gap-2 bg-bg"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about groceries..."
            className="flex-1 rounded-full bg-card px-4 py-2.5 text-[13px] text-ink placeholder:text-mute focus:outline-none focus:ring-2 focus:ring-lime/30 transition-all"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            aria-label="Send message"
            className="w-[40px] h-[40px] rounded-full bg-green hover:bg-green-dark disabled:opacity-40 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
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
            className="fixed z-[2000] min-w-[152px] rounded-xl bg-card shadow-[0_14px_38px_-8px_rgba(0,0,0,0.6)] py-1.5"
          >
            <button
              type="button"
              onClick={() => handleStartReply(contextMenu.msg)}
              className="w-full px-4 py-2.5 text-left text-xs font-medium text-ink hover:bg-bg hover:text-lime flex items-center gap-2.5 cursor-pointer transition-colors"
            >
              <CornerUpLeft size={14} className="text-lime" />
              <span>Reply</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
