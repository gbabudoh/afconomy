"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn, formatPercent } from "@/lib/utils";
import { TrendingUp, TrendingDown, ArrowRight, Clock } from "lucide-react";

type TabKey = "indices" | "gainers" | "losers";

interface ExchangeItem {
  id: string;
  name: string;
  mic: string;
  country: string;
  currency: string;
  stockCount: number;
}

interface StockItem {
  id: string;
  symbol: string;
  name: string;
  exchange: string;
  price: number;
  changePercent: number;
  volume: number;
}

export default function MarketOverview() {
  const [tab, setTab] = useState<TabKey>("indices");
  const [exchanges, setExchanges] = useState<ExchangeItem[]>([]);
  const [stocks, setStocks] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadMarkets = async () => {
      try {
        const [exRes, stRes] = await Promise.all([
          fetch("/api/markets/exchanges", { cache: "no-store" }),
          fetch("/api/markets?limit=30", { cache: "no-store" }),
        ]);

        if (exRes.ok) {
          const exJson = await exRes.json();
          if (active && Array.isArray(exJson.data)) setExchanges(exJson.data);
        }
        if (stRes.ok) {
          const stJson = await stRes.json();
          if (active && Array.isArray(stJson.data)) setStocks(stJson.data);
        }
      } catch {
        // Keep empty state if APIs are unreachable
      } finally {
        if (active) setLoading(false);
      }
    };
    loadMarkets();
    return () => {
      active = false;
    };
  }, []);

  const gainers = stocks
    .filter((s) => s.changePercent >= 0)
    .sort((a, b) => b.changePercent - a.changePercent)
    .slice(0, 8);

  const losers = stocks
    .filter((s) => s.changePercent < 0)
    .sort((a, b) => a.changePercent - b.changePercent)
    .slice(0, 8);

  return (
    <div className="card h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-surface-200">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-brand-500" />
          <h2 className="text-xs font-semibold text-ink-900 uppercase tracking-wider">
            African Markets
          </h2>
        </div>
        <Link
          href="/markets"
          className="text-xs text-brand-600 font-medium hover:text-brand-700 flex items-center gap-1"
        >
          View All <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-surface-200 px-3 bg-surface-100/50">
        {(["indices", "gainers", "losers"] as TabKey[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "px-3 py-2 text-xs font-medium capitalize border-b-2 transition-colors",
              tab === t
                ? "text-brand-600 border-brand-500"
                : "text-ink-500 border-transparent hover:text-ink-700"
            )}
          >
            {t === "gainers" && <TrendingUp className="w-3 h-3 inline mr-1 text-finance-up" />}
            {t === "losers" && <TrendingDown className="w-3 h-3 inline mr-1 text-finance-down" />}
            {t === "indices" ? "Exchanges" : t}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="p-3 flex-1">
        {loading ? (
          <div className="space-y-2.5 py-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-8 rounded skeleton" />
            ))}
          </div>
        ) : tab === "indices" ? (
          exchanges.length === 0 ? (
            <div className="py-10 text-center text-xs text-ink-400">
              No active exchange feeds connected yet.
            </div>
          ) : (
            <div className="space-y-0">
              <div className="grid grid-cols-12 gap-2 text-[10px] font-semibold text-ink-400 uppercase tracking-wider pb-2 border-b border-surface-200">
                <div className="col-span-6">Exchange</div>
                <div className="col-span-3 text-right">Currency</div>
                <div className="col-span-3 text-right">Listed</div>
              </div>
              {exchanges.map((ex) => (
                <Link
                  key={ex.id}
                  href="/markets"
                  className="grid grid-cols-12 gap-2 items-center py-2 border-b border-surface-100 hover:bg-surface-50 transition-colors px-1 -mx-1 rounded"
                >
                  <div className="col-span-6 min-w-0">
                    <p className="text-xs font-medium text-ink-900 leading-tight truncate">
                      {ex.name}
                    </p>
                    <p className="text-[10px] text-ink-400">
                      {ex.mic} · {ex.country}
                    </p>
                  </div>
                  <div className="col-span-3 text-right font-tabular text-xs text-ink-600">
                    {ex.currency}
                  </div>
                  <div className="col-span-3 text-right text-xs font-semibold font-tabular text-ink-900">
                    {ex.stockCount}
                  </div>
                </Link>
              ))}
            </div>
          )
        ) : tab === "gainers" ? (
          gainers.length === 0 ? (
            <div className="py-10 text-center text-xs text-ink-400">
              No gaining equities reported yet.
            </div>
          ) : (
            <div className="space-y-0">
              <div className="grid grid-cols-12 gap-2 text-[10px] font-semibold text-ink-400 uppercase tracking-wider pb-2 border-b border-surface-200">
                <div className="col-span-6">Stock</div>
                <div className="col-span-3 text-right">Price</div>
                <div className="col-span-3 text-right">Change</div>
              </div>
              {gainers.map((s) => (
                <Link
                  key={s.id}
                  href="/markets"
                  className="grid grid-cols-12 gap-2 items-center py-2 border-b border-surface-100 hover:bg-surface-50 transition-colors"
                >
                  <div className="col-span-6 min-w-0">
                    <p className="text-xs font-semibold text-ink-900">{s.symbol}</p>
                    <p className="text-[10px] text-ink-400 truncate">
                      {s.name} · {s.exchange}
                    </p>
                  </div>
                  <div className="col-span-3 text-right font-tabular text-xs font-medium text-ink-800">
                    {s.price.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </div>
                  <div className="col-span-3 text-right">
                    <span className="change-up font-tabular">{formatPercent(s.changePercent)}</span>
                  </div>
                </Link>
              ))}
            </div>
          )
        ) : losers.length === 0 ? (
          <div className="py-10 text-center text-xs text-ink-400">
            No declining equities reported yet.
          </div>
        ) : (
          <div className="space-y-0">
            <div className="grid grid-cols-12 gap-2 text-[10px] font-semibold text-ink-400 uppercase tracking-wider pb-2 border-b border-surface-200">
              <div className="col-span-6">Stock</div>
              <div className="col-span-3 text-right">Price</div>
              <div className="col-span-3 text-right">Change</div>
            </div>
            {losers.map((s) => (
              <Link
                key={s.id}
                href="/markets"
                className="grid grid-cols-12 gap-2 items-center py-2 border-b border-surface-100 hover:bg-surface-50 transition-colors"
              >
                <div className="col-span-6 min-w-0">
                  <p className="text-xs font-semibold text-ink-900">{s.symbol}</p>
                  <p className="text-[10px] text-ink-400 truncate">
                    {s.name} · {s.exchange}
                  </p>
                </div>
                <div className="col-span-3 text-right font-tabular text-xs font-medium text-ink-800">
                  {s.price.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </div>
                <div className="col-span-3 text-right">
                  <span className="change-down font-tabular">{formatPercent(s.changePercent)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-3 pt-2 border-t border-surface-100 flex items-center gap-1.5 text-[10px] text-ink-400">
          <Clock className="w-3 h-3" />
          <span>Live market feed · African exchanges</span>
        </div>
      </div>
    </div>
  );
}
