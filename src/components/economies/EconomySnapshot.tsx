"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Globe2, ArrowRight } from "lucide-react";

interface EconomySnapshotRow {
  code: string;
  name: string;
  flag?: string;
  gdpGrowth: number | null;
  inflation: number | null;
  rating?: string | null;
  creditRating?: string | null;
}

export default function EconomySnapshot() {
  const [economies, setEconomies] = useState<EconomySnapshotRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadEconomies = async () => {
      try {
        const res = await fetch("/api/economies", { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        if (active && Array.isArray(json.data)) {
          setEconomies(json.data.slice(0, 6));
        }
      } catch {
        // Keep empty state if API is unreachable
      } finally {
        if (active) setLoading(false);
      }
    };
    loadEconomies();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="card h-full flex flex-col">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-surface-200">
        <div className="flex items-center gap-2">
          <Globe2 className="w-4 h-4 text-brand-500" />
          <h2 className="text-xs font-semibold text-ink-900 uppercase tracking-wider">
            Economy Watch
          </h2>
        </div>
        <Link
          href="/economies"
          className="text-xs text-brand-600 font-medium hover:text-brand-700 flex items-center gap-1"
        >
          All <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="p-3 flex-1">
        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-8 rounded skeleton" />
            ))}
          </div>
        ) : economies.length === 0 ? (
          <div className="py-10 text-center text-xs text-ink-400">
            No macro indicators loaded.
          </div>
        ) : (
          <>
            <div className="text-[10px] font-semibold text-ink-400 uppercase tracking-wider grid grid-cols-12 gap-1 pb-2 border-b border-surface-200">
              <div className="col-span-5">Country</div>
              <div className="col-span-2 text-right">GDP %</div>
              <div className="col-span-3 text-right">Inflation</div>
              <div className="col-span-2 text-right">Rating</div>
            </div>

            {economies.map((eco) => {
              const rating = eco.rating || eco.creditRating || "—";
              return (
                <Link
                  key={eco.code}
                  href="/economies"
                  className="grid grid-cols-12 gap-1 items-center py-2 border-b border-surface-100 hover:bg-surface-50 transition-colors"
                >
                  <div className="col-span-5 flex items-center gap-1.5 min-w-0">
                    {eco.flag && <span className="text-sm">{eco.flag}</span>}
                    <span className="text-xs font-medium text-ink-800 truncate">{eco.name}</span>
                  </div>
                  <div className="col-span-2 text-right">
                    {eco.gdpGrowth !== null ? (
                      <span
                        className={cn(
                          "text-xs font-tabular font-medium",
                          eco.gdpGrowth >= 3
                            ? "text-finance-up"
                            : eco.gdpGrowth >= 1
                              ? "text-finance-gold"
                              : "text-finance-down"
                        )}
                      >
                        {eco.gdpGrowth.toFixed(1)}%
                      </span>
                    ) : (
                      <span className="text-xs text-ink-400">—</span>
                    )}
                  </div>
                  <div className="col-span-3 text-right font-tabular text-xs text-ink-600">
                    {eco.inflation !== null ? `${eco.inflation.toFixed(1)}%` : "—"}
                  </div>
                  <div className="col-span-2 text-right">
                    <span className="text-[10px] font-semibold font-mono bg-surface-100 border border-surface-200 text-ink-700 px-1.5 py-0.5 rounded">
                      {rating}
                    </span>
                  </div>
                </Link>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}
