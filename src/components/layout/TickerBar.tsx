"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface TickerItem {
  symbol: string;
  name: string;
  exchange: string;
  price: number;
  change: number;
  changePercent: number;
  currency: string;
  type: "stock" | "index" | "currency";
}

export default function TickerBar() {
  const [tickers, setTickers] = useState<TickerItem[]>([]);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    let active = true;
    const loadTickers = async () => {
      try {
        const [mktRes, fxRes] = await Promise.all([
          fetch("/api/markets?limit=15", { cache: "no-store" }),
          fetch("/api/currencies?base=USD", { cache: "no-store" }),
        ]);

        const items: TickerItem[] = [];

        if (mktRes.ok) {
          const mktJson = await mktRes.json();
          if (Array.isArray(mktJson.data)) {
            for (const s of mktJson.data) {
              items.push({
                symbol: s.symbol,
                name: s.name,
                exchange: s.exchange || "",
                price: Number(s.price) || 0,
                change: Number(s.change) || 0,
                changePercent: Number(s.changePercent) || 0,
                currency: s.currency || "",
                type: "stock",
              });
            }
          }
        }

        if (fxRes.ok) {
          const fxJson = await fxRes.json();
          if (Array.isArray(fxJson.data)) {
            for (const c of fxJson.data.slice(0, 8)) {
              items.push({
                symbol: `${c.code}/USD`,
                name: c.name,
                exchange: "",
                price: Number(c.rate) || 0,
                change: Number(c.change24h) || 0,
                changePercent: Number(c.changePercent24h) || 0,
                currency: c.symbol || "",
                type: "currency",
              });
            }
          }
        }

        if (active) setTickers(items);
      } catch {
        // Keep empty state if APIs are unreachable
      }
    };

    loadTickers();
    const interval = setInterval(loadTickers, 30000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  if (tickers.length === 0) {
    return (
      <div className="bg-white border-b border-surface-200 h-8 flex items-center px-3 select-none">
        <div className="flex items-center gap-1.5 mr-3">
          <span className="text-[10px] font-semibold text-ink-500 uppercase tracking-widest">Live</span>
          <span className="w-1.5 h-1.5 rounded-full bg-ink-300" />
        </div>
        <span className="text-[11px] text-ink-400">
          Market ticker feed awaiting live exchange data
        </span>
      </div>
    );
  }

  return (
    <div
      className="bg-white border-b border-surface-200 h-8 flex items-center overflow-hidden select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="flex-shrink-0 px-3 border-r border-surface-200 h-full flex items-center gap-1.5">
        <span className="text-[10px] font-semibold text-ink-500 uppercase tracking-widest">Live</span>
        <span className="w-1.5 h-1.5 rounded-full bg-finance-up animate-pulse-live" />
      </div>

      <div className="ticker-container flex-1">
        <div
          className="ticker-track"
          style={{ animationPlayState: isPaused ? "paused" : "running" }}
        >
          {[...tickers, ...tickers].map((item, i) => (
            <TickerChip key={`${item.symbol}-${i}`} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
}

function TickerChip({ item }: { item: TickerItem }) {
  const isUp = item.change >= 0;
  return (
    <div className="inline-flex items-center gap-1.5 px-3 py-1 border-r border-surface-100 cursor-pointer hover:bg-surface-50 transition-colors">
      <span className="text-ticker font-medium text-ink-700 whitespace-nowrap">
        {item.symbol}
      </span>
      {item.exchange && (
        <span className="text-[9px] text-ink-400 font-medium">
          {item.exchange}
        </span>
      )}
      <span className="text-ticker font-tabular font-semibold text-ink-900 whitespace-nowrap">
        {item.type === "currency"
          ? item.price.toFixed(2)
          : item.price >= 1000
            ? item.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
            : item.price.toFixed(2)}
      </span>
      <span
        className={cn(
          "text-ticker font-tabular font-medium whitespace-nowrap",
          isUp ? "text-finance-up" : "text-finance-down"
        )}
      >
        {isUp ? "▲" : "▼"} {Math.abs(item.changePercent).toFixed(2)}%
      </span>
    </div>
  );
}
