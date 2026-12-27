"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Activity, Check, Cpu, RefreshCw, RotateCcw, Zap } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://assignment10-prb14-server.vercel.app"
).replace(/\/+$/, "");

interface AiModelOption {
  id: string;
  label: string;
  provider: "groq" | "gemini";
  note: string;
}

interface AiProviderItem {
  id: string;
  label: string;
  provider: "groq" | "gemini";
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
      subtitle="Monitor Groq/Gemini key usage, switch active models, and manage automatic failover"
    >
      {loading ? (
        <div className="rounded-3xl bg-white p-10 text-center text-xs text-[#646B64]">
          Loading live provider status...
        </div>
      ) : authNeeded ? (
        <form
          onSubmit={handleServerLogin}
          className="max-w-md rounded-3xl bg-white p-7 space-y-4 shadow-[0_12px_36px_-18px_rgba(13,17,13,0.12)]"
        >
          <div className="flex items-center gap-2.5 text-[#132A17]">
            <Cpu size={18} />
            <h2 className="text-base font-semibold">Connect Live Admin Session</h2>
          </div>
          <p className="text-xs text-[#646B64] leading-relaxed">
            Authenticate with the live backend admin account (`admin@greenbasket.com`) to inspect API key health, token usage, and switch active AI models.
          </p>
          <input
            type="password"
            required
            value={adminPassword}
            onChange={(e) => setAdminPassword(e.target.value)}
            placeholder="Admin password"
            className="w-full rounded-2xl bg-[#F8F9F5] px-4 py-3 text-sm text-[#0D110D] focus:outline-none"
          />
          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 rounded-full bg-[#132A17] hover:bg-[#0D110D] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-50"
          >
            {saving ? "Connecting..." : "Connect Admin AI Console"}
          </button>
        </form>
      ) : status ? (
        <div className="space-y-7">
          {/* Top Controls */}
          <div className="rounded-3xl bg-white p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#646B64]">
                  Active Model
                </p>
                <p className="font-mono-tabular text-sm font-semibold text-[#0D110D] mt-0.5">
                  {status.config.activeModel}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#646B64]">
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
                      ? "bg-[#132A17] text-white"
                      : "bg-[#F2F3EF] text-[#646B64]"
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
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F8F9F5] hover:bg-[#ECEEE8] text-xs font-medium text-[#0D110D] cursor-pointer"
              >
                <RefreshCw size={13} />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                onClick={handleResetStats}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F8F9F5] hover:bg-[#F7EFEF] text-xs font-medium text-[#646B64] hover:text-[#8C4742] cursor-pointer"
              >
                <RotateCcw size={13} />
                <span>Reset Stats</span>
              </button>
            </div>
          </div>

          {/* Model Switcher */}
          <div className="rounded-3xl bg-white p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#0D110D]">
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
                        ? "bg-[#132A17] text-white"
                        : "bg-[#F8F9F5] hover:bg-[#EFF1EC] text-[#0D110D]"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] uppercase tracking-[0.16em] opacity-75">
                        {model.provider}
                      </span>
                      {active && <Check size={14} className="text-[#C9DC73]" />}
                    </div>
                    <p className="text-xs font-semibold">{model.label}</p>
                    <p
                      className={`text-[11px] mt-1 ${
                        active ? "text-white/75" : "text-[#646B64]"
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
                className="rounded-3xl bg-white p-6 space-y-5 flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-semibold text-[#0D110D]">
                        {item.label}
                      </h3>
                      {item.isActive && (
                        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#132A17] bg-[#C9DC73] px-2 py-0.5 rounded-full">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="font-mono-tabular text-xs text-[#646B64] mt-1">
                      {item.maskedKey}
                    </p>
                  </div>

                  <span
                    className={`flex items-center gap-1.5 text-xs font-medium ${
                      item.status === "healthy"
                        ? "text-[#132A17]"
                        : item.status === "cooldown"
                        ? "text-[#8C4742]"
                        : "text-[#646B64]"
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        item.status === "healthy"
                          ? "bg-[#132A17]"
                          : item.status === "cooldown"
                          ? "bg-[#8C4742]"
                          : "bg-[#646B64]"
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
                  <div className="rounded-2xl bg-[#F8F9F5] py-3 px-2">
                    <p className="text-[10px] uppercase tracking-wider text-[#646B64]">
                      Requests
                    </p>
                    <p className="font-mono-tabular text-base font-semibold text-[#0D110D] mt-0.5">
                      {item.totalRequests}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#F8F9F5] py-3 px-2">
                    <p className="text-[10px] uppercase tracking-wider text-[#646B64]">
                      Success
                    </p>
                    <p className="font-mono-tabular text-base font-semibold text-[#132A17] mt-0.5">
                      {item.successfulRequests}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#F8F9F5] py-3 px-2">
                    <p className="text-[10px] uppercase tracking-wider text-[#646B64]">
                      429 Hits
                    </p>
                    <p className="font-mono-tabular text-base font-semibold text-[#8C4742] mt-0.5">
                      {item.rateLimitHits}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#F8F9F5] py-3 px-2">
                    <p className="text-[10px] uppercase tracking-wider text-[#646B64]">
                      Tokens
                    </p>
                    <p className="font-mono-tabular text-base font-semibold text-[#0D110D] mt-0.5">
                      {item.totalTokens}
                    </p>
                  </div>
                </div>

                {item.lastError && (
                  <p className="text-[11px] text-[#8C4742] bg-[#F7EFEF] rounded-xl px-3 py-2 truncate">
                    Last error: {item.lastError}
                  </p>
                )}

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={item.isActive || saving}
                    onClick={() => updateConfig({ activeProviderId: item.id })}
                    className={`flex-1 py-2.5 rounded-full text-xs font-semibold transition-colors cursor-pointer disabled:cursor-default ${
                      item.isActive
                        ? "bg-[#F8F9F5] text-[#646B64]"
                        : "bg-[#132A17] hover:bg-[#0D110D] text-white"
                    }`}
                  >
                    {item.isActive ? "Currently Active" : "Set as Active Key"}
                  </button>
                  <button
                    type="button"
                    disabled={testingId === item.id}
                    onClick={() => handleTest(item.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#F8F9F5] hover:bg-[#EFF1EC] text-xs font-medium text-[#0D110D] cursor-pointer"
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
