"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Tv, Play, Users, ArrowRight, Calendar } from "lucide-react";

interface ChannelPreview {
  id: string;
  name: string;
  description: string | null;
  isLive: boolean;
  viewerCount: number;
}

interface SchedulePreview {
  id: string;
  title: string;
  host: string | null;
  startTime: string;
}

interface RecordingPreview {
  id: string;
  title: string;
  duration: number | null;
  viewCount: number;
}

function formatDuration(seconds: number | null): string {
  if (!seconds || seconds <= 0) return "--:--";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export default function LiveTVPreview() {
  const [channels, setChannels] = useState<ChannelPreview[]>([]);
  const [schedule, setSchedule] = useState<SchedulePreview[]>([]);
  const [recordings, setRecordings] = useState<RecordingPreview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadTV = async () => {
      try {
        const res = await fetch("/api/tv?type=all", { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        if (!active) return;
        if (Array.isArray(json.channels)) setChannels(json.channels);
        if (Array.isArray(json.schedule)) setSchedule(json.schedule.slice(0, 3));
        if (Array.isArray(json.recordings)) setRecordings(json.recordings.slice(0, 3));
      } catch {
        // Keep empty state if API is unreachable
      } finally {
        if (active) setLoading(false);
      }
    };
    loadTV();
    return () => {
      active = false;
    };
  }, []);

  const primaryChannel = channels.find((c) => c.isLive) ?? channels[0] ?? null;

  return (
    <div className="card h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-surface-200">
        <div className="flex items-center gap-2">
          <Tv className="w-4 h-4 text-brand-500" />
          <h2 className="text-xs font-semibold text-ink-900 uppercase tracking-wider">Afconomy TV</h2>
        </div>
        <Link href="/tv" className="text-xs text-brand-600 font-medium hover:text-brand-700 flex items-center gap-1">
          Watch <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Live stream preview */}
      <Link
        href="/tv"
        className="mx-3 mt-3 mb-3 relative rounded-md overflow-hidden bg-ink-900 aspect-video group cursor-pointer border border-surface-200 block"
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent z-10" />
        <div className="absolute inset-0 flex items-center justify-center z-20">
          <div className="w-11 h-11 rounded-full bg-brand-500/85 backdrop-blur-sm flex items-center justify-center group-hover:bg-brand-400 transition-colors">
            <Play className="w-5 h-5 text-white ml-0.5" />
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-[#0f1419] via-[#1a1f2e] to-[#2c1b1e]" />
        {primaryChannel?.isLive && (
          <div className="absolute top-3 left-3 z-20">
            <span className="live-badge text-[10px]">
              <span className="live-dot" />
              LIVE
            </span>
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 p-3 z-20">
          <p className="text-white text-sm font-semibold leading-tight">
            {primaryChannel ? primaryChannel.name : "Afconomy Broadcast Desk"}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-white/70 text-[10px] truncate">
              {primaryChannel?.description || (loading ? "Checking live streams..." : "Open TV desk for broadcasts")}
            </span>
            {primaryChannel?.isLive && (
              <>
                <span className="text-white/40 text-[10px]">·</span>
                <span className="text-white/70 text-[10px] flex items-center gap-1 flex-shrink-0">
                  <Users className="w-2.5 h-2.5" />
                  {primaryChannel.viewerCount.toLocaleString()}
                </span>
              </>
            )}
          </div>
        </div>
      </Link>

      {/* Upcoming */}
      <div className="px-4 mb-3">
        <h3 className="text-[10px] font-semibold text-ink-400 uppercase tracking-wider mb-2 flex items-center gap-1">
          <Calendar className="w-3 h-3" /> Coming Up
        </h3>
        {schedule.length === 0 ? (
          <p className="text-[11px] text-ink-400 py-1">No scheduled shows today.</p>
        ) : (
          <div className="space-y-1.5">
            {schedule.map((show) => (
              <Link
                key={show.id}
                href="/tv"
                className="flex items-center justify-between py-1.5 hover:bg-surface-50 rounded px-1.5 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-ink-800 truncate">{show.title}</p>
                  <p className="text-[10px] text-ink-400">{show.host || "Afconomy"}</p>
                </div>
                <span className="text-[10px] font-tabular text-ink-500 flex-shrink-0 ml-2">
                  {new Date(show.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Recent recordings */}
      <div className="px-4 pb-4 mt-auto">
        <h3 className="text-[10px] font-semibold text-ink-400 uppercase tracking-wider mb-2">
          Recent Episodes
        </h3>
        {recordings.length === 0 ? (
          <p className="text-[11px] text-ink-400 py-1">No on-demand episodes published yet.</p>
        ) : (
          <div className="space-y-1.5">
            {recordings.map((rec) => (
              <Link
                key={rec.id}
                href="/tv"
                className="flex items-center justify-between py-1.5 hover:bg-surface-50 rounded px-1.5 transition-colors"
              >
                <p className="text-xs text-ink-700 truncate mr-2">{rec.title}</p>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-[10px] text-ink-400 font-tabular">
                    {formatDuration(rec.duration)}
                  </span>
                  <span className="text-[10px] text-ink-300">·</span>
                  <span className="text-[10px] text-ink-400 font-tabular">
                    {rec.viewCount.toLocaleString()}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
