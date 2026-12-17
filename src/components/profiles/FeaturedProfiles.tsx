"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Briefcase, ArrowRight, BadgeCheck } from "lucide-react";

interface FeaturedProfileItem {
  id: string;
  slug: string;
  name: string;
  title: string | null;
  company: string | null;
  country: string | null;
  industry: string | null;
  netWorth: string | null;
  isVerified: boolean;
  dealCount: number;
}

export default function FeaturedProfiles() {
  const [profiles, setProfiles] = useState<FeaturedProfileItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch("/api/profiles?limit=4", { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        if (active && Array.isArray(json.data)) {
          setProfiles(json.data);
        }
      } catch {
        // Keep empty state if API is unavailable
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="card h-full flex flex-col">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-surface-200">
        <div className="flex items-center gap-2">
          <Briefcase className="w-4 h-4 text-brand-500" />
          <h2 className="text-xs font-semibold text-ink-900 uppercase tracking-wider">
            Business Profiles
          </h2>
        </div>
        <Link
          href="/profiles"
          className="text-xs text-brand-600 font-medium hover:text-brand-700 flex items-center gap-1"
        >
          All Profiles <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="p-3 flex-1">
        {loading ? (
          <div className="grid grid-cols-2 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-3 rounded-md border border-surface-200 space-y-2">
                <div className="h-8 w-8 rounded-md skeleton" />
                <div className="h-3 w-3/4 skeleton" />
                <div className="h-3 w-1/2 skeleton" />
              </div>
            ))}
          </div>
        ) : profiles.length === 0 ? (
          <div className="py-10 text-center text-xs text-ink-400">
            No business profiles published yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {profiles.map((p) => (
              <Link
                key={p.id}
                href="/profiles"
                className="rounded-md border border-surface-200 p-3 hover:border-brand-300 hover:bg-surface-50 transition-colors"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-md bg-brand-50 border border-brand-200 flex items-center justify-center text-xs font-semibold text-brand-700">
                    {p.name
                      .split(" ")
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  {p.isVerified && <BadgeCheck className="w-3.5 h-3.5 text-brand-600" />}
                </div>
                <p className="text-xs font-semibold text-ink-900 leading-tight truncate">
                  {p.name}
                </p>
                <p className="text-[10px] text-ink-500 mt-0.5 truncate">
                  {[p.title, p.company].filter(Boolean).join(", ") || p.industry || "Executive"}
                </p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[10px] text-ink-400">{p.country || "Africa"}</span>
                  <span className="text-[10px] font-semibold font-tabular text-finance-gold">
                    {p.netWorth || `${p.dealCount} deals`}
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
