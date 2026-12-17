"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn, formatPercent } from "@/lib/utils";
import { DollarSign, ArrowRight } from "lucide-react";

interface CurrencyTile {
  id: string;
  code: string;
  name: string;
  rate: number;
  changePercent24h: number;
}

export default function CurrencyHeatMap() {
  const [currencies, setCurrencies] = useState<CurrencyTile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadFX = async () => {
      try {
        const res = await fetch("/api/currencies?base=USD", { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        if (active && Array.isArray(json.data)) {
          setCurrencies(json.data.slice(0, 10));
        }
      } catch {
        // Keep empty state if API is unreachable
      } finally {
        if (active) setLoading(false);
      }
    };
    loadFX();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="card h-full flex flex-col">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-surface-200">
        <div className="flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-brand-500" />
          <h2 className="text-xs font-semibold text-ink-900 uppercase tracking-wider">
            Currencies vs USD
          </h2>
        </div>
        <Link
          href="/currencies"
          className="text-xs text-brand-600 font-medium hover:text-brand-700 flex items-center gap-1"
        >
          All <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="p-3 flex-1">
        {loading ? (
          <div className="grid grid-cols-2 gap-1.5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-14 rounded-md skeleton" />
            ))}
          </div>
        ) : currencies.length === 0 ? (
          <div className="py-10 text-center text-xs text-ink-400">
            No live FX rates published yet.{" "}
            <Link href="/currencies" className="text-brand-600 hover:underline">
              Open FX Converter
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-1.5">
            {currencies.map((cur) => {
              const isUp = cur.changePercent24h >= 0;
              return (
                <Link
                  key={cur.id}
                  href="/currencies"
                  className={cn(
                    "rounded-md px-3 py-2 cursor-pointer transition-colors border block",
                    isUp
                      ? "bg-emerald-50/70 border-emerald-200/70 hover:bg-emerald-100/70"
                      : "bg-red-50/70 border-red-200/70 hover:bg-red-100/70"
                  )}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-ink-800">{cur.code}</span>
                    <span
                      className={cn(
                        "text-[10px] font-bold font-tabular",
                        isUp ? "text-finance-up" : "text-finance-down"
                      )}
                    >
                      {formatPercent(cur.changePercent24h)}
                    </span>
                  </div>
                  <div className="text-xs font-tabular text-ink-600">
                    {Number(cur.rate).toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
