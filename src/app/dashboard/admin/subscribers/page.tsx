"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Copy, Download, Mail, RefreshCw, Search, Trash2, X } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/shared/EmptyState";
import { apiFetch } from "@/lib/api";

interface Subscriber {
  id: string;
  email: string;
  source: string;
  subscribedAt: string;
}

export default function AdminSubscribersPage() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadSubscribers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{
        success?: boolean;
        message?: string;
        subscribers?: Subscriber[];
      }>("/api/admin/subscribers");
      if (res.ok && Array.isArray(res.data.subscribers)) {
        setSubscribers(res.data.subscribers);
      } else {
        toast.error(res.data.message || "Could not load subscribers");
      }
    } catch {
      toast.error("Failed to reach subscribers API");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSubscribers();
  }, [loadSubscribers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return subscribers;
    return subscribers.filter((s) => s.email.toLowerCase().includes(q));
  }, [subscribers, search]);

  const handleDelete = async (sub: Subscriber) => {
    setDeletingId(sub.id);
    try {
      const res = await apiFetch<{ success?: boolean; message?: string }>(
        `/api/admin/subscribers/${encodeURIComponent(sub.id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setSubscribers((prev) => prev.filter((item) => item.id !== sub.id));
        toast.success(`Removed ${sub.email}`);
      } else {
        toast.error(res.data.message || "Could not remove subscriber");
      }
    } catch {
      toast.error("Network error while removing subscriber");
    } finally {
      setDeletingId(null);
    }
  };

  const handleCopyAll = async () => {
    if (filtered.length === 0) return;
    try {
      await navigator.clipboard.writeText(filtered.map((s) => s.email).join(", "));
      toast.success(`Copied ${filtered.length} email(s) to clipboard`);
    } catch {
      toast.error("Could not access clipboard");
    }
  };

  const handleExportCsv = () => {
    if (filtered.length === 0) return;
    const header = "email,source,subscribedAt\n";
    const rows = filtered
      .map((s) => `"${s.email}","${s.source}","${s.subscribedAt}"`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `greenbasket-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Exported subscribers CSV");
  };

  return (
    <DashboardShell
      allowedRole="admin"
      title="Newsletter Subscribers"
      subtitle="Emails collected from the footer Harvest Dispatch signup card"
    >
      <div className="space-y-6">
        {/* Summary & Actions Bar */}
        <div className="rounded-[24px] bg-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-green text-lime flex items-center justify-center shrink-0">
              <Mail size={20} />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-mute">
                Total Subscribers
              </p>
              <p className="font-mono-tabular text-2xl font-semibold text-ink">
                {subscribers.length}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <Search
                size={14}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-mute"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search email..."
                className="w-full rounded-full bg-bg pl-9 pr-8 py-2.5 text-xs text-ink placeholder:text-mute focus:outline-none focus:ring-2 focus:ring-lime/35"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-mute hover:text-ink cursor-pointer"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => void loadSubscribers()}
              className="inline-flex items-center gap-1.5 rounded-full bg-bg hover:bg-green/25 px-4 py-2.5 text-xs font-semibold text-ink cursor-pointer transition-colors"
            >
              <RefreshCw size={13} />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              disabled={filtered.length === 0}
              onClick={() => void handleCopyAll()}
              className="inline-flex items-center gap-1.5 rounded-full bg-bg hover:bg-green/25 disabled:opacity-45 px-4 py-2.5 text-xs font-semibold text-ink cursor-pointer transition-colors"
            >
              <Copy size={13} />
              <span>Copy All</span>
            </button>

            <button
              type="button"
              disabled={filtered.length === 0}
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-full bg-green hover:bg-green-dark disabled:opacity-45 px-4 py-2.5 text-xs font-semibold text-white cursor-pointer transition-colors"
            >
              <Download size={13} />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Subscriber List */}
        {loading ? (
          <div className="rounded-[24px] bg-card p-12 text-center text-xs text-mute">
            Loading subscribers...
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            variant="search"
            title={search ? "No matching subscribers" : "No subscribers yet"}
            description={
              search
                ? "Try clearing your search keyword."
                : "When visitors subscribe from the footer Harvest Dispatch card, their emails will appear here."
            }
            actionLabel={search ? "Clear Search" : undefined}
            onAction={search ? () => setSearch("") : undefined}
          />
        ) : (
          <div className="rounded-[24px] bg-card p-6 sm:p-7 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-[10px] font-bold uppercase tracking-[0.18em] text-mute">
                  <th className="pb-4 pl-4 pr-3">#</th>
                  <th className="pb-4 px-3">Email Address</th>
                  <th className="pb-4 px-3">Source</th>
                  <th className="pb-4 px-3">Subscribed Date</th>
                  <th className="pb-4 pl-3 pr-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/60">
                {filtered.map((sub, idx) => (
                  <tr key={sub.id} className="group hover:bg-green/15 transition-colors">
                    <td className="py-3.5 pl-4 pr-3 font-mono-tabular text-mute first:rounded-l-2xl">
                      {idx + 1}
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-ink">
                      {sub.email}
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-green/25 text-lime text-[10px] font-bold uppercase tracking-wider">
                        {sub.source}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-mute font-mono-tabular">
                      {new Date(sub.subscribedAt).toLocaleString()}
                    </td>
                    <td className="py-3.5 pl-3 pr-4 text-right last:rounded-r-2xl">
                      <button
                        type="button"
                        disabled={deletingId === sub.id}
                        onClick={() => void handleDelete(sub)}
                        aria-label={`Remove ${sub.email}`}
                        className="inline-flex items-center gap-1 rounded-full bg-bg hover:bg-[#f0707a]/20 px-3 py-1.5 text-[11px] font-semibold text-mute hover:text-[#f0707a] transition-colors cursor-pointer disabled:opacity-45"
                      >
                        <Trash2 size={12} />
                        <span>Remove</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
