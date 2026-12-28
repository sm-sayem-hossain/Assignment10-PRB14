"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Activity, Check, Copy, Cpu, RefreshCw, RotateCcw, Zap } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://assignment10-prb14-server.vercel.app"
).replace(/\/+$/, "");

interface AiModelOption {
  id: string;
  label: string;
  provider: "groq";
  note: string;
}

interface GroqRateLimitInfo {
  limitRequests?: number | null;
  remainingRequests?: number | null;
  resetRequests?: string | null;
  limitTokens?: number | null;
  remainingTokens?: number | null;
  resetTokens?: string | null;
  updatedAt?: string;
}

interface AiProviderItem {
  id: string;
  label: string;
  provider: "groq";
  maskedKey: string;
  isActive: boolean;
  status: "healthy" | "cooldown" | "degraded";
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  rateLimitHits: number;
  totalTokens: number;
  lastModel: string | null;
  lastError: string | null;
  lastUsedAt: string | null;
  cooldownUntil: string | null;
  rateLimits?: GroqRateLimitInfo | null;
}

interface AiStatusPayload {
  config: {
    activeProviderId: string;
    activeModel: string;
    autoFailover: boolean;
    updatedAt: string;
  };
  availableModels: AiModelOption[];
  providers: AiProviderItem[];
}

export default function AdminAiSettingsPage() {
  const [token, setToken] = useState<string>("");
  const [status, setStatus] = useState<AiStatusPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [expandedErrorId, setExpandedErrorId] = useState<string | null>(null);
  const [authNeeded, setAuthNeeded] = useState(false);
  const [adminPassword, setAdminPassword] = useState("Password1");

  const fetchStatus = useCallback(async (jwt: string) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/ai/status`, {
        headers: { Authorization: `Bearer ${jwt}` },
      });
      if (res.status === 401 || res.status === 403) {
        setAuthNeeded(true);
        setLoading(false);
        return;
      }
      const data = (await res.json()) as { success?: boolean } & AiStatusPayload;
      if (data.success) {
        setStatus({
          config: data.config,
          availableModels: data.availableModels,
          providers: data.providers,
        });
        setAuthNeeded(false);
      } else {
        toast.error("Unable to load AI provider status");
      }
    } catch {
      toast.error("Could not reach backend AI manager");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      const saved = localStorage.getItem("gb_api_token") || "";
      if (saved) {
        setToken(saved);
        void fetchStatus(saved);
      } else {
        setAuthNeeded(true);
        setLoading(false);
      }
    });
  }, [fetchStatus]);

  const handleServerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "admin@greenbasket.com",
          password: adminPassword,
        }),
      });
      const data = (await res.json()) as { token?: string; message?: string };
      if (!res.ok || !data.token) {
        toast.error(data.message || "Admin authentication failed");
        return;
      }
      localStorage.setItem("gb_api_token", data.token);
      setToken(data.token);
      toast.success("Connected to live backend AI console");
      await fetchStatus(data.token);
    } catch {
      toast.error("Backend server could not be reached");
    } finally {
      setSaving(false);
    }
  };

  const updateConfig = async (patch: {
    activeProviderId?: string;
    activeModel?: string;
    autoFailover?: boolean;
  }) => {
    if (!token) return;
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/ai/config`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(patch),
      });
      const data = (await res.json()) as {
        success?: boolean;
        message?: string;
      } & AiStatusPayload;
      if (!res.ok || !data.success) {
        toast.error(data.message || "Failed to update AI settings");
        return;
      }
      setStatus({
        config: data.config,
        availableModels: data.availableModels,
        providers: data.providers,
      });
      toast.success("AI provider configuration updated");
    } catch {
      toast.error("Request failed");
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async (providerId: string) => {
    if (!token) return;
    setTestingId(providerId);
    try {
      const res = await fetch(`${API_BASE}/api/admin/ai/test`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ providerId }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        latencyMs?: number;
        error?: string;
      };
      if (data.ok) {
        toast.success(`${providerId} responded in ${data.latencyMs}ms`);
      } else {
        toast.error(data.error || "Key test failed");
      }
      await fetchStatus(token);
    } catch {
      toast.error("Network error while testing key");
    } finally {
      setTestingId(null);
    }
  };

  const handleResetStats = async () => {
    if (!token) return;
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/ai/reset-stats`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = (await res.json()) as { success?: boolean } & AiStatusPayload;
      if (data.success) {
        setStatus({
          config: data.config,
          availableModels: data.availableModels,
          providers: data.providers,
        });
        toast.success("Usage counters cleared");
      }
    } catch {
      toast.error("Could not reset counters");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell
      allowedRole="admin"
      title="AI Providers & Failover"
      subtitle="Monitor Groq key usage, switch active models, and manage automatic failover"
    >
      {loading ? (
        <div className="rounded-[24px] bg-card p-10 text-center text-xs text-mute">
          Loading live provider status...
        </div>
      ) : authNeeded ? (
        <form
          onSubmit={handleServerLogin}
          className="max-w-md rounded-[24px] bg-card p-7 space-y-4"
        >
          <div className="flex items-center gap-2.5 text-lime">
            <Cpu size={18} />
            <h2 className="text-base font-semibold text-ink">Connect Live Admin Session</h2>
          </div>
          <p className="text-xs text-mute leading-relaxed">
            Authenticate with the live backend admin account (`admin@greenbasket.com`) to inspect API key health, token usage, and switch active AI models.
          </p>
          <input
            type="password"
            required
            value={adminPassword}
            onChange={(e) => setAdminPassword(e.target.value)}
            placeholder="Admin password"
            className="w-full rounded-2xl bg-bg px-4 py-3 text-sm text-ink placeholder:text-mute focus:outline-none focus:ring-2 focus:ring-lime/35"
          />
          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 rounded-full bg-green hover:bg-green-dark text-white text-xs font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-50"
          >
            {saving ? "Connecting..." : "Connect Admin AI Console"}
          </button>
        </form>
      ) : status ? (
        <div className="space-y-6">
          {/* Top Controls */}
          <div className="rounded-[24px] bg-card p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-mute">
                  Active Model
                </p>
                <p className="font-mono-tabular text-sm font-semibold text-ink mt-0.5">
                  {status.config.activeModel}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-mute">
                  Auto Failover
                </p>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    updateConfig({ autoFailover: !status.config.autoFailover })
                  }
                  className={`mt-1 inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                    status.config.autoFailover
                      ? "bg-green text-white"
                      : "bg-bg text-mute"
                  }`}
                >
                  <Zap size={12} />
                  <span>
                    {status.config.autoFailover ? "Enabled" : "Disabled"}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => fetchStatus(token)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-bg hover:bg-green/25 text-xs font-medium text-ink cursor-pointer"
              >
                <RefreshCw size={13} />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                onClick={handleResetStats}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-bg hover:bg-[#f0707a]/20 text-xs font-medium text-mute hover:text-[#f0707a] cursor-pointer"
              >
                <RotateCcw size={13} />
                <span>Reset Stats</span>
              </button>
            </div>
          </div>

          {/* Model Switcher */}
          <div className="rounded-[24px] bg-card p-6 space-y-4">
            <h2 className="text-base font-semibold text-ink">
              Instant Model Switch
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {status.availableModels.map((model) => {
                const active = status.config.activeModel === model.id;
                return (
                  <button
                    key={model.id}
                    type="button"
                    disabled={saving}
                    onClick={() => updateConfig({ activeModel: model.id })}
                    className={`rounded-2xl p-4 text-left transition-all cursor-pointer ${
                      active
                        ? "bg-green text-white"
                        : "bg-bg hover:bg-sky/35 text-ink"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] uppercase tracking-[0.16em] opacity-75">
                        {model.provider}
                      </span>
                      {active && <Check size={14} className="text-lime" />}
                    </div>
                    <p className="text-xs font-semibold">{model.label}</p>
                    <p
                      className={`text-[11px] mt-1 ${
                        active ? "text-white/80" : "text-mute"
                      }`}
                    >
                      {model.note}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* API Key Slots */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {status.providers.map((item) => (
              <div
                key={item.id}
                className="rounded-[24px] bg-card p-6 flex flex-col gap-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-semibold text-ink">
                        {item.label}
                      </h3>
                      {item.isActive && (
                        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-hero-pale-ink bg-lime px-2 py-0.5 rounded-full">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="font-mono-tabular text-xs text-mute mt-1">
                      {item.maskedKey}
                    </p>
                  </div>

                  <span
                    className={`flex items-center gap-1.5 text-xs font-medium ${
                      item.status === "healthy"
                        ? "text-lime"
                        : item.status === "cooldown"
                        ? "text-[#f0707a]"
                        : "text-mute"
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        item.status === "healthy"
                          ? "bg-lime"
                          : item.status === "cooldown"
                          ? "bg-[#f0707a]"
                          : "bg-mute"
                      }`}
                    />
                    {item.status === "healthy"
                      ? "Healthy"
                      : item.status === "cooldown"
                      ? "Cooldown (429)"
                      : "Degraded"}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  <div className="rounded-2xl bg-bg py-3 px-2">
                    <p className="text-[10px] uppercase tracking-wider text-mute">
                      Requests
                    </p>
                    <p className="font-mono-tabular text-base font-semibold text-ink mt-0.5">
                      {item.totalRequests}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-bg py-3 px-2">
                    <p className="text-[10px] uppercase tracking-wider text-mute">
                      Success
                    </p>
                    <p className="font-mono-tabular text-base font-semibold text-lime mt-0.5">
                      {item.successfulRequests}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-bg py-3 px-2">
                    <p className="text-[10px] uppercase tracking-wider text-mute">
                      429 Hits
                    </p>
                    <p className="font-mono-tabular text-base font-semibold text-[#f0707a] mt-0.5">
                      {item.rateLimitHits}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-bg py-3 px-2">
                    <p className="text-[10px] uppercase tracking-wider text-mute">
                      Tokens
                    </p>
                    <p className="font-mono-tabular text-base font-semibold text-ink mt-0.5">
                      {item.totalTokens}
                    </p>
                  </div>
                </div>

                {/* Live Groq Rate Limit Quota — Always visible with consistent aligned layout */}
                {(() => {
                  const rl = item.rateLimits;
                  const hasReq =
                    rl?.limitRequests != null && rl?.remainingRequests != null;
                  const hasTok =
                    rl?.limitTokens != null && rl?.remainingTokens != null;
                  const hasAny = hasReq || hasTok;

                  const reqPct = hasReq
                    ? Math.max(
                        0,
                        Math.min(
                          100,
                          Math.round(
                            (rl!.remainingRequests! / rl!.limitRequests!) * 100
                          )
                        )
                      )
                    : 0;
                  const tokPct = hasTok
                    ? Math.max(
                        0,
                        Math.min(
                          100,
                          Math.round(
                            (rl!.remainingTokens! / rl!.limitTokens!) * 100
                          )
                        )
                      )
                    : 0;
                  const barTone = (pct: number) =>
                    pct <= 10
                      ? "bg-[#f0707a]"
                      : pct <= 25
                      ? "bg-[#f2b632]"
                      : "bg-lime";

                  return (
                    <div className="rounded-2xl bg-bg p-4 space-y-3 flex-1 flex flex-col justify-center">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-lime flex items-center gap-1.5">
                          <Activity size={12} />
                          Live Groq Quota
                        </span>
                        {hasAny && rl?.updatedAt ? (
                          <span className="text-[10px] text-mute font-mono-tabular">
                            Synced{" "}
                            {new Date(rl.updatedAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                              second: "2-digit",
                            })}
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={testingId !== null}
                            onClick={() => handleTest(item.id)}
                            className="inline-flex items-center gap-1 rounded-full bg-green/25 hover:bg-green text-lime hover:text-white px-2.5 py-0.5 text-[10px] font-semibold cursor-pointer transition-colors disabled:opacity-50"
                          >
                            <RefreshCw
                              size={10}
                              className={testingId === item.id ? "animate-spin" : ""}
                            />
                            <span>
                              {testingId === item.id ? "Syncing..." : "Sync quota"}
                            </span>
                          </button>
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] gap-2">
                          <span className="text-mute">Requests Remaining</span>
                          {hasReq ? (
                            <span className="font-mono-tabular font-semibold text-ink">
                              {rl!.remainingRequests!.toLocaleString()} /{" "}
                              {rl!.limitRequests!.toLocaleString()}
                              {rl?.resetRequests ? (
                                <span className="text-mute font-normal">
                                  {" "}· resets {rl.resetRequests}
                                </span>
                              ) : null}
                            </span>
                          ) : (
                            <span className="font-mono-tabular text-mute">
                              Not synced yet
                            </span>
                          )}
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-card overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              hasReq ? barTone(reqPct) : "bg-transparent"
                            }`}
                            style={{ width: `${hasReq ? reqPct : 0}%` }}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] gap-2">
                          <span className="text-mute">Tokens Remaining</span>
                          {hasTok ? (
                            <span className="font-mono-tabular font-semibold text-ink">
                              {rl!.remainingTokens!.toLocaleString()} /{" "}
                              {rl!.limitTokens!.toLocaleString()}
                              {rl?.resetTokens ? (
                                <span className="text-mute font-normal">
                                  {" "}· resets {rl.resetTokens}
                                </span>
                              ) : null}
                            </span>
                          ) : (
                            <span className="font-mono-tabular text-mute">
                              Not synced yet
                            </span>
                          )}
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-card overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              hasTok ? barTone(tokPct) : "bg-transparent"
                            }`}
                            style={{ width: `${hasTok ? tokPct : 0}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {item.lastError && (
                  <div className="text-[11px] text-[#f0707a] bg-[#f0707a]/15 rounded-2xl px-3.5 py-2.5 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={`min-w-0 flex-1 font-mono-tabular leading-relaxed ${
                          expandedErrorId === item.id
                            ? "whitespace-pre-wrap break-all"
                            : "line-clamp-2 break-words"
                        }`}
                      >
                        Last error: {item.lastError}
                      </p>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(item.lastError || "");
                            toast.success("Error copied to clipboard");
                          } catch {
                            toast.error("Could not copy error");
                          }
                        }}
                        aria-label="Copy full error"
                        title="Copy full error"
                        className="shrink-0 inline-flex items-center gap-1 rounded-full bg-[#f0707a]/20 hover:bg-[#f0707a]/35 text-[#ffd5d8] px-2.5 py-1 text-[10px] font-semibold cursor-pointer transition-colors"
                      >
                        <Copy size={11} />
                        <span>Copy</span>
                      </button>
                    </div>
                    {item.lastError.length > 90 && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedErrorId((prev) =>
                            prev === item.id ? null : item.id
                          )
                        }
                        className="text-[10px] font-semibold underline underline-offset-2 text-[#ffd5d8] hover:text-white cursor-pointer"
                      >
                        {expandedErrorId === item.id ? "Show less" : "Show full error"}
                      </button>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={item.isActive || saving}
                    onClick={() => updateConfig({ activeProviderId: item.id })}
                    className={`flex-1 py-2.5 rounded-full text-xs font-semibold transition-colors cursor-pointer disabled:cursor-default ${
                      item.isActive
                        ? "bg-bg text-mute"
                        : "bg-green hover:bg-green-dark text-white"
                    }`}
                  >
                    {item.isActive ? "Currently Active" : "Set as Active Key"}
                  </button>
                  <button
                    type="button"
                    disabled={testingId === item.id}
                    onClick={() => handleTest(item.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-bg hover:bg-sky/35 text-xs font-medium text-ink cursor-pointer"
                  >
                    <Activity size={13} />
                    <span>{testingId === item.id ? "Testing..." : "Test"}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </DashboardShell>
  );
}
