"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn, formatDate } from "@/lib/utils";
import { Bell, CheckCheck, RefreshCw, Zap, TrendingUp, Info } from "lucide-react";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  link: string;
  isRead: boolean;
  createdAt: string;
  source: "notification" | "breaking";
}

export default function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      if (Array.isArray(json.data)) {
        setItems(json.data);
        setUnreadCount(
          typeof json.unreadCount === "number"
            ? json.unreadCount
            : json.data.filter((n: NotificationItem) => !n.isRead).length
        );
      }
    } catch {
      // Keep current state if API is unreachable
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(() => fetchNotifications(), 45000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const markAsRead = async (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isRead: true } : item))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
    } catch {
      // Optimistic state remains
    }
  };

  const markAllRead = async () => {
    setItems((prev) => prev.map((item) => ({ ...item, isRead: true })));
    setUnreadCount(0);
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAll: true }),
      });
    } catch {
      // Optimistic state remains
    }
  };

  const getTypeIcon = (type: string) => {
    if (type === "NEWS_BREAKING") return <Zap className="w-3.5 h-3.5 text-breaking" />;
    if (type === "MARKET_ALERT") return <TrendingUp className="w-3.5 h-3.5 text-brand-600" />;
    return <Info className="w-3.5 h-3.5 text-ink-500" />;
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "p-2 rounded-md transition-colors relative",
          open
            ? "bg-brand-50 text-brand-700"
            : "text-ink-500 hover:text-ink-900 hover:bg-surface-100"
        )}
        aria-label="Notifications"
        aria-expanded={open}
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-breaking text-white text-[9px] font-bold font-tabular flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-surface-200 rounded-md z-50 overflow-hidden">
          {/* Header */}
          <div className="px-3.5 py-2.5 border-b border-surface-200 bg-surface-100/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-ink-900 uppercase tracking-wider">
                Notifications
              </span>
              {unreadCount > 0 && (
                <span className="text-[10px] font-semibold font-tabular px-1.5 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
                  {unreadCount} new
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-brand-600 hover:text-brand-700"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark all read
                </button>
              )}
              <button
                type="button"
                onClick={() => fetchNotifications(true)}
                disabled={refreshing}
                className="p-1 rounded hover:bg-surface-200 text-ink-500 hover:text-ink-900 transition-colors"
                aria-label="Refresh notifications"
              >
                <RefreshCw className={cn("w-3.5 h-3.5", refreshing && "animate-spin")} />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="max-h-80 overflow-y-auto scrollbar-thin divide-y divide-surface-100">
            {loading ? (
              <div className="p-4 space-y-2.5">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="h-3 w-24 skeleton" />
                    <div className="h-3.5 w-full skeleton" />
                  </div>
                ))}
              </div>
            ) : items.length === 0 ? (
              <div className="py-10 px-4 text-center">
                <Bell className="w-6 h-6 text-ink-300 mx-auto mb-1.5" />
                <p className="text-xs font-medium text-ink-700">You&apos;re all caught up</p>
                <p className="text-[11px] text-ink-400 mt-0.5">
                  Market alerts and breaking news notifications will appear here.
                </p>
              </div>
            ) : (
              items.map((item) => (
                <Link
                  key={item.id}
                  href={item.link || "/"}
                  onClick={() => {
                    if (!item.isRead) markAsRead(item.id);
                    setOpen(false);
                  }}
                  className={cn(
                    "block px-3.5 py-2.5 hover:bg-surface-50 transition-colors",
                    !item.isRead && "bg-brand-50/35"
                  )}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5 flex-shrink-0">{getTypeIcon(item.type)}</div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-semibold text-ink-900 truncate">
                          {item.title}
                        </p>
                        <span className="text-[10px] text-ink-400 font-tabular flex-shrink-0">
                          {formatDate(item.createdAt, "relative")}
                        </span>
                      </div>
                      <p className="text-[11px] text-ink-600 line-clamp-2 mt-0.5 leading-snug">
                        {item.message}
                      </p>
                    </div>
                    {!item.isRead && (
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-600 mt-1.5 flex-shrink-0" />
                    )}
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
