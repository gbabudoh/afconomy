"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  Tv,
  Play,
  Users,
  Calendar,
  Radio,
  RefreshCw,
  Clock,
  Film,
} from "lucide-react";

export interface TVChannelItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  streamUrl: string | null;
  isLive: boolean;
  viewerCount: number;
  category: string;
}

export interface TVScheduleItem {
  id: string;
  channelId: string;
  title: string;
  description: string | null;
  host: string | null;
  startTime: string;
  endTime: string;
  isLive: boolean;
  channel?: { name: string; slug?: string };
}

export interface TVRecordingItem {
  id: string;
  channelId: string;
  title: string;
  slug: string;
  description: string | null;
  videoUrl: string;
  thumbnailUrl: string | null;
  duration: number | null;
  host: string | null;
  category: string;
  viewCount: number;
  publishedAt: string;
  channel?: { name: string; slug?: string };
}

interface TVDashboardProps {
  initialChannels: TVChannelItem[];
  initialSchedule: TVScheduleItem[];
  initialRecordings: TVRecordingItem[];
}

function formatDuration(seconds: number | null): string {
  if (!seconds || seconds <= 0) return "--:--";
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "--:--";
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatDateLabel(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function TVDashboard({
  initialChannels,
  initialSchedule,
  initialRecordings,
}: TVDashboardProps) {
  const [channels, setChannels] = useState<TVChannelItem[]>(initialChannels);
  const [schedule, setSchedule] = useState<TVScheduleItem[]>(initialSchedule);
  const [recordings, setRecordings] = useState<TVRecordingItem[]>(initialRecordings);

  const [selectedChannelId, setSelectedChannelId] = useState<string | null>(
    initialChannels[0]?.id ?? null
  );
  const [activeRecording, setActiveRecording] = useState<TVRecordingItem | null>(null);
  const [railTab, setRailTab] = useState<"channels" | "schedule">("channels");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [refreshing, setRefreshing] = useState(false);

  const refreshLive = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/tv?type=all", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.channels)) {
        setChannels(data.channels);
        if (!selectedChannelId && data.channels.length > 0) {
          setSelectedChannelId(data.channels[0].id);
        }
      }
      if (Array.isArray(data.schedule)) setSchedule(data.schedule);
      if (Array.isArray(data.recordings)) setRecordings(data.recordings);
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

  const activeChannel =
    channels.find((c) => c.id === selectedChannelId) ?? channels[0] ?? null;

  const categories = useMemo(
    () => ["ALL", ...Array.from(new Set(recordings.map((r) => r.category)))],
    [recordings]
  );

  const filteredRecordings = useMemo(
    () =>
      categoryFilter === "ALL"
        ? recordings
        : recordings.filter((r) => r.category === categoryFilter),
    [recordings, categoryFilter]
  );

  const liveChannelsCount = channels.filter((c) => c.isLive).length;
  const totalViewers = channels.reduce((acc, c) => acc + (c.isLive ? c.viewerCount : 0), 0);

  const activeVideoSrc = activeRecording
    ? activeRecording.videoUrl
    : activeChannel?.streamUrl ?? null;

  return (
    <div className="space-y-3">
      {/* Top Broadcast Stage — 12-col Enterprise Bento */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
        {/* Main Player Stage (8 cols) */}
        <div className="lg:col-span-8 card overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-surface-200 bg-white">
            <div className="flex items-center gap-2 min-w-0">
              <Radio className="w-4 h-4 text-brand-500 flex-shrink-0" />
              <span className="text-xs font-semibold text-ink-900 uppercase tracking-wider truncate">
                {activeRecording
                  ? `On Demand · ${activeRecording.title}`
                  : activeChannel
                    ? activeChannel.name
                    : "Broadcast Desk"}
              </span>
              {!activeRecording && activeChannel?.isLive && (
                <span className="live-badge text-[10px]">
                  <span className="live-dot" />
                  LIVE
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              {!activeRecording && activeChannel?.isLive && (
                <span className="text-[11px] font-tabular text-ink-500 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-brand-500" />
                  {activeChannel.viewerCount.toLocaleString()} watching
                </span>
              )}
              {activeRecording && activeChannel && (
                <button
                  onClick={() => setActiveRecording(null)}
                  className="text-[11px] font-medium text-brand-600 hover:text-brand-700"
                >
                  Return to Live
                </button>
              )}
              <button
                onClick={refreshLive}
                disabled={refreshing}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-500 hover:text-ink-900 transition-colors"
                title="Refresh live status"
              >
                <RefreshCw className={cn("w-3.5 h-3.5", refreshing && "animate-spin")} />
                Sync
              </button>
            </div>
          </div>

          {/* 16:9 Player */}
          <div className="relative aspect-video bg-[#0f1419] w-full">
            {activeVideoSrc ? (
              <video
                key={activeVideoSrc}
                src={activeVideoSrc}
                controls
                autoPlay
                playsInline
                poster={activeRecording?.thumbnailUrl ?? undefined}
                className="w-full h-full object-contain bg-black"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-[#0f1419] via-[#1a1f2e] to-[#2c1b1e] flex flex-col items-center justify-center p-6 text-center">
                <div className="w-14 h-14 rounded-full bg-brand-500/20 border border-brand-400/40 flex items-center justify-center mb-3">
                  <Tv className="w-6 h-6 text-brand-300" />
                </div>
                <p className="text-white text-sm font-semibold">
                  {activeChannel
                    ? activeChannel.isLive
                      ? `${activeChannel.name} is Live`
                      : `${activeChannel.name} is currently offline`
                    : "No Live Channels Configured"}
                </p>
                <p className="text-white/60 text-xs mt-1 max-w-md">
                  {activeChannel?.description ||
                    "Select a live channel or an on-demand episode below when streams are published."}
                </p>
              </div>
            )}
          </div>

          {/* Active Program Footer */}
          <div className="px-4 py-2.5 border-t border-surface-200 bg-surface-100/50 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-ink-900 truncate">
                {activeRecording
                  ? activeRecording.title
                  : activeChannel?.name ?? "Afconomy Broadcast"}
              </p>
              <p className="text-[11px] text-ink-500 truncate">
                {activeRecording
                  ? activeRecording.description || activeRecording.host || "On-demand program"
                  : activeChannel?.description || "Real-time African financial & economic coverage"}
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-ink-500 font-tabular">
              <span>{liveChannelsCount} Live Channels</span>
              <span>·</span>
              <span>{totalViewers.toLocaleString()} Total Viewers</span>
            </div>
          </div>
        </div>

        {/* Right Rail: Channels & Today's Schedule (4 cols) */}
        <div className="lg:col-span-4 card flex flex-col overflow-hidden">
          <div className="flex border-b border-surface-200 bg-surface-100/60">
            <button
              onClick={() => setRailTab("channels")}
              className={cn(
                "flex-1 px-3 py-2.5 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors flex items-center justify-center gap-1.5",
                railTab === "channels"
                  ? "text-brand-600 border-brand-500 bg-white"
                  : "text-ink-500 border-transparent hover:text-ink-800"
              )}
            >
              <Tv className="w-3.5 h-3.5" />
              Channels ({channels.length})
            </button>
            <button
              onClick={() => setRailTab("schedule")}
              className={cn(
                "flex-1 px-3 py-2.5 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors flex items-center justify-center gap-1.5",
                railTab === "schedule"
                  ? "text-brand-600 border-brand-500 bg-white"
                  : "text-ink-500 border-transparent hover:text-ink-800"
              )}
            >
              <Calendar className="w-3.5 h-3.5" />
              Schedule ({schedule.length})
            </button>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-thin divide-y divide-surface-100">
            {railTab === "channels" && (
              <>
                {channels.length === 0 ? (
                  <div className="p-6 text-center text-xs text-ink-400">
                    No broadcast channels found in database.
                  </div>
                ) : (
                  channels.map((ch) => {
                    const isSelected = !activeRecording && activeChannel?.id === ch.id;
                    return (
                      <button
                        key={ch.id}
                        onClick={() => {
                          setActiveRecording(null);
                          setSelectedChannelId(ch.id);
                        }}
                        className={cn(
                          "w-full text-left px-4 py-3 transition-colors flex items-start justify-between gap-3",
                          isSelected
                            ? "bg-brand-50/70 border-l-2 border-l-brand-600"
                            : "hover:bg-surface-50"
                        )}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-ink-900 truncate">
                              {ch.name}
                            </span>
                            {ch.isLive ? (
                              <span className="live-badge text-[9px] py-0">
                                <span className="live-dot w-1 h-1" />
                                LIVE
                              </span>
                            ) : (
                              <span className="text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded bg-surface-100 text-ink-500 border border-surface-200">
                                {ch.category}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-ink-500 mt-0.5 line-clamp-2">
                            {ch.description || "Financial broadcast stream"}
                          </p>
                        </div>
                        {ch.isLive && (
                          <span className="text-[10px] font-tabular text-ink-500 flex items-center gap-1 flex-shrink-0 mt-0.5">
                            <Users className="w-3 h-3" />
                            {ch.viewerCount.toLocaleString()}
                          </span>
                        )}
                      </button>
                    );
                  })
                )}
              </>
            )}

            {railTab === "schedule" && (
              <>
                {schedule.length === 0 ? (
                  <div className="p-6 text-center text-xs text-ink-400">
                    No programs scheduled for today.
                  </div>
                ) : (
                  schedule.map((item) => (
                    <div
                      key={item.id}
                      className={cn(
                        "px-4 py-2.5 flex items-start gap-3",
                        item.isLive && "bg-brand-50/70 border-l-2 border-l-brand-600"
                      )}
                    >
                      <span className="text-[11px] font-tabular font-semibold text-ink-500 w-12 flex-shrink-0 pt-0.5">
                        {formatTime(item.startTime)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-semibold text-ink-900 truncate">
                            {item.title}
                          </p>
                          {item.isLive && (
                            <span className="live-badge text-[9px] py-0">
                              <span className="live-dot w-1 h-1" />
                              LIVE
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-ink-500 mt-0.5 truncate">
                          {item.host || item.channel?.name || "Afconomy Desk"}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Full-Width On-Demand VOD Library */}
      <div className="card overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-2.5 border-b border-surface-200 bg-white">
          <div className="flex items-center gap-2">
            <Film className="w-4 h-4 text-brand-500" />
            <h2 className="text-xs font-semibold text-ink-900 uppercase tracking-wider">
              On Demand Library
            </h2>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto scrollbar-thin">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors",
                  categoryFilter === cat
                    ? "bg-brand-600 text-white"
                    : "bg-surface-100 text-ink-600 hover:bg-brand-50 hover:text-brand-700"
                )}
              >
                {cat === "ALL" ? "All Programs" : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3">
          {filteredRecordings.length === 0 ? (
            <div className="py-10 text-center text-xs text-ink-400">
              No on-demand recordings published yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {filteredRecordings.map((rec) => {
                const isPlaying = activeRecording?.id === rec.id;
                return (
                  <button
                    key={rec.id}
                    onClick={() => {
                      setActiveRecording(rec);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className={cn(
                      "text-left rounded-md border p-2.5 transition-colors group",
                      isPlaying
                        ? "border-brand-500 bg-brand-50/40"
                        : "border-surface-200 bg-white hover:border-brand-300 hover:bg-surface-50"
                    )}
                  >
                    <div className="aspect-video bg-[#0f1419] rounded relative overflow-hidden mb-2">
                      {rec.thumbnailUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={rec.thumbnailUrl}
                          alt={rec.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#0f1419] via-[#1a1f2e] to-[#2c1b1e]" />
                      )}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/35 transition-colors">
                        <div className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:bg-brand-600 transition-colors">
                          <Play className="w-4 h-4 text-white ml-0.5" />
                        </div>
                      </div>
                      <span className="absolute top-2 left-2 bg-ink-900/80 text-white text-[9px] font-semibold px-1.5 py-0.5 rounded uppercase">
                        {rec.category}
                      </span>
                      <span className="absolute bottom-2 right-2 bg-black/75 text-white text-[10px] font-tabular px-1.5 py-0.5 rounded inline-flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" />
                        {formatDuration(rec.duration)}
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-ink-900 line-clamp-2 leading-snug group-hover:text-brand-700">
                      {rec.title}
                    </p>
                    <div className="flex items-center justify-between mt-1.5 text-[10px] text-ink-400 font-tabular">
                      <span>{rec.host || rec.channel?.name || "Afconomy"}</span>
                      <span>
                        {formatDateLabel(rec.publishedAt)} · {rec.viewCount.toLocaleString()} views
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
