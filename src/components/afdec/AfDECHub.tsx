"use client";

import { useEffect, useMemo, useState } from "react";
import { cn, formatDate } from "@/lib/utils";
import {
  Search,
  Users,
  MessageSquare,
  Hash,
  Shield,
  RefreshCw,
  BadgeCheck,
  Tag,
} from "lucide-react";

export interface AfDECMessageItem {
  id: string;
  content: string;
  createdAt: string;
  author: string;
}

export interface AfDECChannelItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isDefault: boolean;
  messages: AfDECMessageItem[];
}

export interface AfDECCommunityItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category: string;
  avatarUrl: string | null;
  memberCount: number;
  isVerified: boolean;
  rules: string | null;
  tags: string[];
  channelCount: number;
  channels: AfDECChannelItem[];
}

interface AfDECHubProps {
  initialCommunities: AfDECCommunityItem[];
}

export default function AfDECHub({ initialCommunities }: AfDECHubProps) {
  const [communities, setCommunities] = useState<AfDECCommunityItem[]>(initialCommunities);
  const [category, setCategory] = useState<string>("ALL");
  const [search, setSearch] = useState<string>("");
  const [selectedCommunityId, setSelectedCommunityId] = useState<string | null>(
    initialCommunities[0]?.id ?? null
  );
  const [selectedChannelId, setSelectedChannelId] = useState<string | null>(
    initialCommunities[0]?.channels[0]?.id ?? null
  );
  const [refreshing, setRefreshing] = useState(false);

  const refreshLive = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/afdec/communities?limit=50", { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      if (Array.isArray(json.data)) {
        setCommunities(json.data);
        if (!selectedCommunityId && json.data.length > 0) {
          setSelectedCommunityId(json.data[0].id);
          setSelectedChannelId(json.data[0].channels?.[0]?.id ?? null);
        }
      }
    } catch {
      // Keep current state if background refresh fails
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const interval = setInterval(refreshLive, 30000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const c of communities) {
      if (c.category) set.add(c.category);
    }
    return ["ALL", ...Array.from(set).sort()];
  }, [communities]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return communities.filter((c) => {
      if (category !== "ALL" && c.category !== category) return false;
      if (
        q &&
        !c.name.toLowerCase().includes(q) &&
        !(c.description || "").toLowerCase().includes(q) &&
        !c.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [communities, category, search]);

  const activeCommunity =
    filtered.find((c) => c.id === selectedCommunityId) ?? filtered[0] ?? null;

  const activeChannel =
    activeCommunity?.channels.find((ch) => ch.id === selectedChannelId) ??
    activeCommunity?.channels[0] ??
    null;

  const totalMembers = communities.reduce((sum, c) => sum + c.memberCount, 0);
  const totalChannels = communities.reduce((sum, c) => sum + c.channelCount, 0);
  const verifiedCount = communities.filter((c) => c.isVerified).length;

  return (
    <div className="space-y-3">
      {/* 4-Card Community KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="card px-4 py-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-brand-50 border border-brand-200 flex items-center justify-center">
            <Users className="w-4 h-4 text-brand-600" />
          </div>
          <div>
            <p className="text-base font-bold font-tabular text-ink-900">
              {totalMembers.toLocaleString()}
            </p>
            <p className="text-[10px] text-ink-500 uppercase font-semibold">Members</p>
          </div>
        </div>

        <div className="card px-4 py-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-surface-100 border border-surface-200 flex items-center justify-center">
            <Hash className="w-4 h-4 text-brand-600" />
          </div>
          <div>
            <p className="text-base font-bold font-tabular text-ink-900">
              {communities.length}
            </p>
            <p className="text-[10px] text-ink-500 uppercase font-semibold">Communities</p>
          </div>
        </div>

        <div className="card px-4 py-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-surface-100 border border-surface-200 flex items-center justify-center">
            <MessageSquare className="w-4 h-4 text-ink-600" />
          </div>
          <div>
            <p className="text-base font-bold font-tabular text-ink-900">{totalChannels}</p>
            <p className="text-[10px] text-ink-500 uppercase font-semibold">Channels</p>
          </div>
        </div>

        <div className="card px-4 py-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-emerald-50 border border-emerald-200 flex items-center justify-center">
            <Shield className="w-4 h-4 text-finance-up" />
          </div>
          <div>
            <p className="text-base font-bold font-tabular text-ink-900">{verifiedCount}</p>
            <p className="text-[10px] text-ink-500 uppercase font-semibold">Verified Hubs</p>
          </div>
        </div>
      </div>

      {/* Unified Filter & Search Toolbar */}
      <div className="card p-2.5 space-y-2">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          <div className="relative flex-1 lg:max-w-md">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ink-400" />
            <input
              type="text"
              placeholder="Search communities, topics, descriptions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-surface-100 rounded-md border border-surface-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-400/30 focus:border-brand-500 transition-all"
            />
          </div>

          <button
            onClick={refreshLive}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-surface-200 bg-white hover:bg-surface-100 text-xs font-medium text-ink-600 transition-colors self-start lg:self-auto"
          >
            <RefreshCw className={cn("w-3.5 h-3.5", refreshing && "animate-spin")} />
            Sync
          </button>
        </div>

        {categories.length > 1 && (
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-thin pt-1 border-t border-surface-100">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors",
                  category === cat
                    ? "bg-brand-600 text-white"
                    : "bg-surface-100 text-ink-600 hover:bg-brand-50 hover:text-brand-700"
                )}
              >
                {cat === "ALL" ? "All Communities" : cat.replace(/_/g, " ")}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 12-Column Split Community Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        {/* Left: Communities Directory (5 cols) */}
        <div className="lg:col-span-5 card overflow-hidden">
          <div className="px-4 py-2.5 border-b border-surface-200 bg-surface-100/60 flex items-center justify-between">
            <h2 className="text-xs font-semibold text-ink-900 uppercase tracking-wider">
              Communities ({filtered.length})
            </h2>
          </div>

          <div className="divide-y divide-surface-100 max-h-[600px] overflow-y-auto scrollbar-thin">
            {filtered.length === 0 ? (
              <div className="p-8 text-center text-xs text-ink-400">
                {communities.length === 0
                  ? "No public communities created yet. Connect your database to populate AfDEC."
                  : "No communities match your search or category filter."}
              </div>
            ) : (
              filtered.map((c) => {
                const isSelected = activeCommunity?.id === c.id;
                const latestMsg = c.channels[0]?.messages[0];

                return (
                  <button
                    key={c.id}
                    onClick={() => {
                      setSelectedCommunityId(c.id);
                      setSelectedChannelId(c.channels[0]?.id ?? null);
                    }}
                    className={cn(
                      "w-full text-left px-4 py-3 transition-colors flex items-start justify-between gap-3",
                      isSelected
                        ? "bg-brand-50/70 border-l-2 border-l-brand-600"
                        : "hover:bg-surface-50"
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-ink-900 truncate">
                          {c.name}
                        </span>
                        {c.isVerified && (
                          <BadgeCheck className="w-3.5 h-3.5 text-brand-600 flex-shrink-0" />
                        )}
                        <span className="text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded bg-surface-100 border border-surface-200 text-ink-600">
                          {c.category.replace(/_/g, " ")}
                        </span>
                      </div>
                      {c.description && (
                        <p className="text-[11px] text-ink-500 mt-0.5 line-clamp-1">
                          {c.description}
                        </p>
                      )}
                      {latestMsg && (
                        <p className="text-[10px] text-ink-400 italic mt-1 line-clamp-1">
                          &ldquo;{latestMsg.content}&rdquo;
                        </p>
                      )}
                    </div>

                    <div className="text-right flex-shrink-0 font-tabular">
                      <p className="text-[11px] font-semibold text-ink-800">
                        {c.memberCount.toLocaleString()}
                      </p>
                      <p className="text-[10px] text-ink-400">{c.channelCount} ch</p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Active Community & Channel Viewer (7 cols) */}
        <div className="lg:col-span-7 card overflow-hidden">
          {!activeCommunity ? (
            <div className="p-12 text-center">
              <MessageSquare className="w-8 h-8 text-ink-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-ink-800">Select a Community</p>
              <p className="text-xs text-ink-500 mt-1">
                Choose a community on the left to inspect its channels and live discussions.
              </p>
            </div>
          ) : (
            <div>
              {/* Community Header */}
              <div className="px-4 py-3 border-b border-surface-200 bg-white flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-ink-900">{activeCommunity.name}</h2>
                    {activeCommunity.isVerified && (
                      <BadgeCheck className="w-4 h-4 text-brand-600" />
                    )}
                    <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
                      {activeCommunity.category.replace(/_/g, " ")}
                    </span>
                  </div>
                  <p className="text-xs text-ink-500 mt-0.5">
                    {activeCommunity.description || "Community exchange hub"}
                  </p>
                </div>
                <span className="text-xs font-tabular text-ink-600 font-medium">
                  {activeCommunity.memberCount.toLocaleString()} members
                </span>
              </div>

              {/* Channel Tabs */}
              {activeCommunity.channels.length > 0 && (
                <div className="flex items-center gap-1 px-3 py-2 border-b border-surface-200 bg-surface-100/60 overflow-x-auto scrollbar-thin">
                  {activeCommunity.channels.map((ch) => (
                    <button
                      key={ch.id}
                      onClick={() => setSelectedChannelId(ch.id)}
                      className={cn(
                        "inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors",
                        activeChannel?.id === ch.id
                          ? "bg-brand-600 text-white"
                          : "bg-white border border-surface-200 text-ink-600 hover:bg-brand-50 hover:text-brand-700"
                      )}
                    >
                      <Hash className="w-3 h-3" />
                      {ch.name}
                    </button>
                  ))}
                </div>
              )}

              {/* Messages Feed */}
              <div className="p-4 space-y-2.5 min-h-[280px] max-h-[420px] overflow-y-auto scrollbar-thin bg-surface-50/40">
                {!activeChannel || activeChannel.messages.length === 0 ? (
                  <div className="py-12 text-center text-xs text-ink-400">
                    No messages posted in #{activeChannel?.name || "general"} yet.
                  </div>
                ) : (
                  activeChannel.messages.map((m) => (
                    <div
                      key={m.id}
                      className="bg-white border border-surface-200 rounded-md p-3"
                    >
                      <div className="flex items-center justify-between text-[10px] text-ink-400 mb-1">
                        <span className="font-semibold text-ink-800">{m.author}</span>
                        <span className="font-tabular">{formatDate(m.createdAt, "relative")}</span>
                      </div>
                      <p className="text-xs text-ink-800 leading-relaxed whitespace-pre-line">
                        {m.content}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {/* Tags / Rules Footer */}
              {(activeCommunity.tags.length > 0 || activeCommunity.rules) && (
                <div className="px-4 py-2.5 border-t border-surface-200 bg-white flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-500">
                  {activeCommunity.tags.length > 0 && (
                    <div className="flex items-center gap-1 flex-wrap">
                      <Tag className="w-3 h-3 text-ink-400" />
                      {activeCommunity.tags.map((t) => (
                        <span
                          key={t}
                          className="px-1.5 py-0.5 rounded bg-surface-100 border border-surface-200 text-[10px]"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                  {activeCommunity.rules && (
                    <span className="text-[10px] text-ink-400 truncate max-w-md">
                      Rules: {activeCommunity.rules}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
