"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, MessageCircle, Hash } from "lucide-react";

interface PreviewCommunity {
  id: string;
  name: string;
  slug: string;
  category: string;
  memberCount: number;
  channelCount: number;
  channels: { messages: { content: string }[] }[];
}

export default function AfDECPreview() {
  const [communities, setCommunities] = useState<PreviewCommunity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch("/api/afdec/communities?limit=5", { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        if (active && Array.isArray(json.data)) {
          setCommunities(json.data);
        }
      } catch {
        // Keep empty state if API is unreachable
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const totalMembers = communities.reduce((sum, c) => sum + c.memberCount, 0);
  const totalChannels = communities.reduce((sum, c) => sum + c.channelCount, 0);

  return (
    <div className="card h-full flex flex-col">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-surface-200">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-brand-600 flex items-center justify-center">
            <span className="text-[9px] font-bold text-white">Af</span>
          </div>
          <div>
            <h2 className="text-xs font-semibold text-ink-900 uppercase tracking-wider">AfDEC</h2>
          </div>
        </div>
        <Link
          href="/afdec"
          className="text-xs text-brand-600 font-medium hover:text-brand-700 flex items-center gap-1"
        >
          Explore <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Stats bar */}
      <div className="mx-3 mt-3 mb-2 rounded-md bg-gradient-financial p-2.5 flex items-center justify-around border border-surface-200">
        <div className="text-center">
          <p className="text-sm font-bold font-tabular text-ink-900">
            {totalMembers.toLocaleString()}
          </p>
          <p className="text-[10px] text-ink-500">Members</p>
        </div>
        <div className="w-px h-7 bg-surface-300" />
        <div className="text-center">
          <p className="text-sm font-bold font-tabular text-ink-900">{communities.length}</p>
          <p className="text-[10px] text-ink-500">Communities</p>
        </div>
        <div className="w-px h-7 bg-surface-300" />
        <div className="text-center">
          <p className="text-sm font-bold font-tabular text-ink-900">{totalChannels}</p>
          <p className="text-[10px] text-ink-500">Channels</p>
        </div>
      </div>

      {/* Community list */}
      <div className="px-3 pb-3 flex-1">
        {loading ? (
          <div className="space-y-2 pt-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 rounded-md skeleton" />
            ))}
          </div>
        ) : communities.length === 0 ? (
          <div className="py-8 text-center text-xs text-ink-400">
            No public communities published yet.
          </div>
        ) : (
          <div className="space-y-1">
            {communities.map((c) => {
              const latest = c.channels[0]?.messages[0]?.content;
              return (
                <Link
                  key={c.id}
                  href="/afdec"
                  className="flex items-center gap-2.5 py-2 px-2 rounded-md hover:bg-surface-50 transition-colors"
                >
                  <div className="w-7 h-7 rounded-md bg-brand-50 border border-brand-200 flex items-center justify-center flex-shrink-0">
                    <Hash className="w-3.5 h-3.5 text-brand-600" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-medium text-ink-900 truncate">{c.name}</p>
                      <span className="text-[9px] text-ink-400 uppercase">{c.category}</span>
                    </div>
                    {latest && (
                      <p className="text-[10px] text-ink-400 truncate flex items-center gap-1 mt-0.5">
                        <MessageCircle className="w-2.5 h-2.5 flex-shrink-0" />
                        {latest}
                      </p>
                    )}
                  </div>
                  <span className="text-[10px] font-tabular text-ink-500 flex-shrink-0">
                    {c.memberCount.toLocaleString()}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
