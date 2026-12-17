"use client";

import { useState, useMemo } from "react";
import { cn, formatPercent } from "@/lib/utils";
import {
  TrendingUp, TrendingDown, Search,
  ArrowUpDown, ArrowUp, ArrowDown, Globe2, Star
} from "lucide-react";

type ExchangeTab = "all" | string;
type SortField = "price" | "change" | "volume" | "marketCap";

const DEMO_STOCKS = [
  { symbol: "DANGCEM", name: "Dangote Cement Plc", exchange: "NGX", sector: "Industrial Goods", price: 290.50, change: 1.57, volume: 12500000, marketCap: 4950000000000, currency: "₦", spark: [281, 283, 285, 284, 287, 289, 290.5] },
  { symbol: "GTCO", name: "Guaranty Trust Holding", exchange: "NGX", sector: "Banking", price: 45.20, change: 4.12, volume: 25400000, marketCap: 1328000000000, currency: "₦", spark: [41, 41.5, 42.3, 43, 43.8, 44.5, 45.2] },
  { symbol: "AIRTELAFRI", name: "Airtel Africa Plc", exchange: "NGX", sector: "Telecoms", price: 2050.00, change: -0.73, volume: 450000, marketCap: 7700000000000, currency: "₦", spark: [2080, 2075, 2068, 2070, 2060, 2055, 2050] },
  { symbol: "ZENITHBANK", name: "Zenith Bank Plc", exchange: "NGX", sector: "Banking", price: 38.90, change: 2.11, volume: 18700000, marketCap: 1222000000000, currency: "₦", spark: [36.5, 37, 37.2, 37.8, 38.1, 38.4, 38.9] },
  { symbol: "MTN", name: "MTN Group Ltd", exchange: "JSE", sector: "Telecoms", price: 8542, change: -1.48, volume: 3200000, marketCap: 155000000000, currency: "R", spark: [8720, 8690, 8650, 8680, 8610, 8580, 8542] },
  { symbol: "NASPERS", name: "Naspers Ltd", exchange: "JSE", sector: "Technology", price: 352400, change: 0.89, volume: 890000, marketCap: 760000000000, currency: "R", spark: [347000, 348500, 349000, 350200, 351000, 351800, 352400] },
  { symbol: "FNB", name: "FirstRand Ltd", exchange: "JSE", sector: "Banking", price: 7245, change: 1.23, volume: 4500000, marketCap: 410000000000, currency: "R", spark: [7110, 7135, 7150, 7180, 7200, 7220, 7245] },
  { symbol: "CIB", name: "Commercial Intl Bank", exchange: "EGX", sector: "Banking", price: 72.30, change: 1.69, volume: 8900000, marketCap: 150000000000, currency: "E£", spark: [69.8, 70.2, 70.5, 71.0, 71.4, 71.9, 72.3] },
  { symbol: "TMGH", name: "Talaat Moustafa Group", exchange: "EGX", sector: "Real Estate", price: 48.90, change: 3.21, volume: 12000000, marketCap: 98000000000, currency: "E£", spark: [45.8, 46.2, 46.9, 47.4, 47.9, 48.4, 48.9] },
  { symbol: "SCOM", name: "Safaricom PLC", exchange: "NSE", sector: "Telecoms", price: 28.75, change: 1.77, volume: 15600000, marketCap: 1150000000000, currency: "KSh", spark: [27.9, 28.0, 28.2, 28.3, 28.5, 28.6, 28.75] },
  { symbol: "EQTY", name: "Equity Group Holdings", exchange: "NSE", sector: "Banking", price: 52.25, change: -0.47, volume: 3400000, marketCap: 197000000000, currency: "KSh", spark: [52.8, 52.7, 52.5, 52.6, 52.4, 52.3, 52.25] },
  { symbol: "IAM", name: "Itissalat Al-Maghrib", exchange: "CASA", sector: "Telecoms", price: 134.50, change: 0.56, volume: 1200000, marketCap: 118000000000, currency: "MAD", spark: [133.2, 133.5, 133.4, 133.8, 134.0, 134.2, 134.5] },
];

function StockSparkline({ points, positive }: { points: number[]; positive: boolean }) {
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const coords = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * 56;
      const y = 18 - ((p - min) / range) * 14;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg width="56" height="20" viewBox="0 0 56 20" className="inline-block overflow-visible">
      <polyline
        fill="none"
        stroke={positive ? "#10b981" : "#dc2626"}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords}
      />
    </svg>
  );
}

export default function MarketsDashboard() {
  const [exchange, setExchange] = useState<ExchangeTab>("all");
  const [sector, setSector] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortField>("change");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [watchlist, setWatchlist] = useState<Record<string, boolean>>({});

  const sectors = useMemo(() => ["all", ...Array.from(new Set(DEMO_STOCKS.map((s) => s.sector)))], []);

  const toggleSort = (field: SortField) => {
    if (sortBy === field) {
      setSortDir((prev) => (prev === "desc" ? "asc" : "desc"));
    } else {
      setSortBy(field);
      setSortDir("desc");
    }
  };

  const toggleWatchlist = (symbol: string) => {
    setWatchlist((prev) => ({ ...prev, [symbol]: !prev[symbol] }));
  };

  const filtered = useMemo(() => {
    return DEMO_STOCKS
      .filter((s) => {
        if (exchange !== "all" && s.exchange !== exchange) return false;
        if (sector !== "all" && s.sector !== sector) return false;
        if (search && !s.symbol.toLowerCase().includes(search.toLowerCase()) && !s.name.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
      })
      .sort((a, b) => {
        const diff = sortDir === "desc" ? b[sortBy] - a[sortBy] : a[sortBy] - b[sortBy];
        return diff;
      });
  }, [exchange, sector, search, sortBy, sortDir]);

  const advancers = filtered.filter((s) => s.change >= 0).length;
  const decliners = filtered.length - advancers;
  const breadthPct = filtered.length > 0 ? Math.round((advancers / filtered.length) * 100) : 50;
  const topGainer = [...DEMO_STOCKS].sort((a, b) => b.change - a.change)[0];
  const topLoser = [...DEMO_STOCKS].sort((a, b) => a.change - b.change)[0];

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortBy !== field) return <ArrowUpDown className="w-3 h-3 text-ink-300 inline ml-1" />;
    return sortDir === "desc"
      ? <ArrowDown className="w-3 h-3 text-brand-600 inline ml-1" />
      : <ArrowUp className="w-3 h-3 text-brand-600 inline ml-1" />;
  };

  return (
    <div className="space-y-3">
      {/* KPI / Market Breadth Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="card px-4 py-3">
          <p className="text-[10px] font-semibold text-ink-400 uppercase tracking-wider">Tracked Equities</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-lg font-bold font-tabular text-ink-900">{filtered.length}</span>
            <span className="text-[11px] text-ink-500">{exchange === "all" ? "All Exchanges" : exchange}</span>
          </div>
        </div>

        <div className="card px-4 py-3">
          <p className="text-[10px] font-semibold text-ink-400 uppercase tracking-wider">Market Breadth</p>
          <div className="flex items-center justify-between mt-1 text-xs font-tabular font-semibold">
            <span className="text-finance-up">{advancers} Adv</span>
            <span className="text-finance-down">{decliners} Dec</span>
          </div>
          <div className="w-full h-1.5 bg-red-100 rounded-full overflow-hidden mt-1.5">
            <div className="h-full bg-finance-up transition-all" style={{ width: `${breadthPct}%` }} />
          </div>
        </div>

        <div className="card px-4 py-3">
          <p className="text-[10px] font-semibold text-ink-400 uppercase tracking-wider">Top Gainer</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-sm font-bold text-ink-900">{topGainer.symbol} <span className="text-[10px] font-normal text-ink-400">{topGainer.exchange}</span></span>
            <span className="change-up font-tabular">{formatPercent(topGainer.change)}</span>
          </div>
        </div>

        <div className="card px-4 py-3">
          <p className="text-[10px] font-semibold text-ink-400 uppercase tracking-wider">Top Decliner</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-sm font-bold text-ink-900">{topLoser.symbol} <span className="text-[10px] font-normal text-ink-400">{topLoser.exchange}</span></span>
            <span className="change-down font-tabular">{formatPercent(topLoser.change)}</span>
          </div>
        </div>
      </div>

      {/* Unified Screener Card */}
      <div className="card overflow-hidden">
        {/* Exchange selector bar */}
        <div className="flex items-center gap-1.5 px-3 py-2.5 border-b border-surface-200 bg-surface-100/60 overflow-x-auto scrollbar-thin">
          <button
            onClick={() => setExchange("all")}
            className={cn(
              "px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors",
              exchange === "all"
                ? "bg-brand-600 text-white"
                : "bg-white border border-surface-200 text-ink-600 hover:bg-brand-50 hover:text-brand-700"
            )}
          >
            <Globe2 className="w-3 h-3 inline mr-1" />
            All Exchanges
          </button>
          {["NGX", "JSE", "EGX", "NSE", "GSE", "CASA", "BRVM", "DSE"].map((ex) => (
            <button
              key={ex}
              onClick={() => setExchange(ex)}
              className={cn(
                "px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors",
                exchange === ex
                  ? "bg-brand-600 text-white"
                  : "bg-white border border-surface-200 text-ink-600 hover:bg-brand-50 hover:text-brand-700"
              )}
            >
              {ex}
            </button>
          ))}
        </div>

        {/* Search & Sector Filter bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 px-3 py-2.5 border-b border-surface-200 bg-white">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ink-400" />
            <input
              type="text"
              placeholder="Filter by ticker or company name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-surface-100 rounded-md border border-surface-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-400/30 focus:border-brand-500 transition-all"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto scrollbar-thin">
            {sectors.map((sec) => (
              <button
                key={sec}
                onClick={() => setSector(sec)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors",
                  sector === sec
                    ? "bg-brand-50 text-brand-700 border border-brand-200"
                    : "text-ink-500 hover:bg-surface-100 hover:text-ink-800 border border-transparent"
                )}
              >
                {sec === "all" ? "All Sectors" : sec}
              </button>
            ))}
          </div>
        </div>

        {/* Stocks table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-surface-200 bg-surface-100/80">
                <th className="w-8 pl-3 py-2.5" aria-label="Watchlist" />
                <th className="text-left text-[10px] font-semibold text-ink-400 uppercase tracking-wider px-2 py-2.5">Stock</th>
                <th className="text-left text-[10px] font-semibold text-ink-400 uppercase tracking-wider px-3 py-2.5">Exchange</th>
                <th className="text-left text-[10px] font-semibold text-ink-400 uppercase tracking-wider px-3 py-2.5">Sector</th>
                <th className="text-center text-[10px] font-semibold text-ink-400 uppercase tracking-wider px-3 py-2.5">7D Trend</th>
                <th
                  onClick={() => toggleSort("price")}
                  className="text-right text-[10px] font-semibold text-ink-500 hover:text-ink-900 uppercase tracking-wider px-3 py-2.5 cursor-pointer select-none"
                >
                  Price <SortIcon field="price" />
                </th>
                <th
                  onClick={() => toggleSort("change")}
                  className="text-right text-[10px] font-semibold text-ink-500 hover:text-ink-900 uppercase tracking-wider px-3 py-2.5 cursor-pointer select-none"
                >
                  Change <SortIcon field="change" />
                </th>
                <th
                  onClick={() => toggleSort("volume")}
                  className="text-right text-[10px] font-semibold text-ink-500 hover:text-ink-900 uppercase tracking-wider px-3 py-2.5 cursor-pointer select-none"
                >
                  Volume <SortIcon field="volume" />
                </th>
                <th
                  onClick={() => toggleSort("marketCap")}
                  className="text-right text-[10px] font-semibold text-ink-500 hover:text-ink-900 uppercase tracking-wider px-4 py-2.5 cursor-pointer select-none"
                >
                  Market Cap <SortIcon field="marketCap" />
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((stock) => {
                const isSaved = !!watchlist[stock.symbol];
                return (
                  <tr key={`${stock.symbol}-${stock.exchange}`} className="border-b border-surface-100 hover:bg-surface-50 transition-colors cursor-pointer">
                    <td className="pl-3 py-2.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWatchlist(stock.symbol);
                        }}
                        className="p-1 rounded hover:bg-surface-200/60 transition-colors"
                        aria-label={`Toggle ${stock.symbol} watchlist`}
                      >
                        <Star className={cn("w-3.5 h-3.5", isSaved ? "fill-finance-gold text-finance-gold" : "text-ink-300")} />
                      </button>
                    </td>
                    <td className="px-2 py-2.5">
                      <p className="text-xs font-semibold text-ink-900">{stock.symbol}</p>
                      <p className="text-[10px] text-ink-400 truncate max-w-[200px]">{stock.name}</p>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="text-[10px] font-medium text-ink-700 bg-surface-100 border border-surface-200 px-1.5 py-0.5 rounded">{stock.exchange}</span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="text-[11px] text-ink-600">{stock.sector}</span>
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <StockSparkline points={stock.spark} positive={stock.change >= 0} />
                    </td>
                    <td className="px-3 py-2.5 text-right font-tabular text-xs font-semibold text-ink-900">
                      {stock.currency}{stock.price.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <span className={cn(
                        "text-xs font-tabular font-medium px-1.5 py-0.5 rounded inline-flex items-center gap-0.5",
                        stock.change >= 0 ? "change-up" : "change-down"
                      )}>
                        {stock.change >= 0 ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
                        {formatPercent(stock.change)}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right text-xs font-tabular text-ink-500">
                      {(stock.volume / 1e6).toFixed(1)}M
                    </td>
                    <td className="px-4 py-2.5 text-right text-xs font-tabular text-ink-700 font-medium">
                      {stock.currency}{stock.marketCap >= 1e12 ? (stock.marketCap / 1e12).toFixed(1) + "T" : (stock.marketCap / 1e9).toFixed(1) + "B"}
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-xs text-ink-400">
                    No equities match your current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
