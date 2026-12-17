"use client";

import { useMemo, useState } from "react";
import { cn, formatPercent } from "@/lib/utils";
import { AFRICAN_CURRENCIES } from "@/data/currencies";
import {
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ArrowLeftRight,
  Calculator,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

type BaseCurrency = "USD" | "EUR" | "GBP";
type SortField = "name" | "rate" | "change24h" | "change7d" | "change30d";
type PerfFilter = "all" | "up" | "down";

// 1 USD in base currency (used for cross-rate conversion)
const BASE_TO_USD: Record<BaseCurrency, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
};

const DEMO_RATES = AFRICAN_CURRENCIES.slice(0, 30).map((c, i) => {
  const rateToUSD =
    [
      1580.25, 18.24, 50.85, 153.40, 15.72, 10.12, 2645.00, 127.80, 615.42, 920.50,
      0.61, 1750.00, 134.50, 56.20, 13.72, 46.50, 25.80, 362.00, 97.30, 18.24,
      601.50, 1.33, 2650.00, 571.00, 69.80, 23100, 1725.00, 192.50, 102.80, 14.28,
    ][i] || 100;
  const change24h =
    [
      -0.79, 0.83, -0.49, -0.52, 0.51, 0.18, -0.33, -1.24, 0.12, -0.67,
      0.45, -2.10, 0.34, 0.92, -0.28, 0.56, -0.89, 0.73, -1.45, 0.83,
      -0.15, 1.12, -0.67, 0.08, -0.42, -1.78, -2.34, 0.21, -0.56, 0.38,
    ][i] || 0;
  const change7d =
    [
      -1.2, 2.1, -0.8, -1.5, 1.8, 0.4, -0.9, -3.2, 0.3, -1.4,
      1.1, -4.5, 0.7, 2.3, -0.6, 1.2, -2.1, 1.5, -3.8, 2.1,
      -0.3, 2.8, -1.4, 0.2, -0.9, -3.9, -5.1, 0.5, -1.2, 0.8,
    ][i] || 0;
  const change30d =
    [
      -2.5, 4.3, -1.2, -3.1, 3.5, 0.8, -1.8, -6.5, 0.6, -2.8,
      2.2, -8.9, 1.4, 4.6, -1.2, 2.4, -4.2, 3.0, -7.6, 4.3,
      -0.6, 5.6, -2.8, 0.4, -1.8, -7.8, -10.2, 1.0, -2.4, 1.6,
    ][i] || 0;

  // Deterministic 7-point 30D trend curve based on 30D/7D/24h changes
  const start = 100 / (1 + change30d / 100);
  const mid = 100 / (1 + change7d / 100);
  const spark = [
    start,
    start + (mid - start) * 0.25,
    start + (mid - start) * 0.55,
    start + (mid - start) * 0.8,
    mid,
    100 - change24h * 0.5,
    100,
  ];

  return {
    ...c,
    rateToUSD,
    change24h,
    change7d,
    change30d,
    spark,
  };
});

const CONVERTER_OPTIONS = [
  { code: "USD", name: "US Dollar", symbol: "$", rateToUSD: 1 },
  { code: "EUR", name: "Euro", symbol: "€", rateToUSD: BASE_TO_USD.EUR },
  { code: "GBP", name: "British Pound", symbol: "£", rateToUSD: BASE_TO_USD.GBP },
  ...DEMO_RATES.map((c) => ({
    code: c.code,
    name: c.name,
    symbol: c.symbol,
    rateToUSD: c.rateToUSD,
  })),
];

function FXSparkline({ points, positive }: { points: number[]; positive: boolean }) {
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const coords = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * 52;
      const y = 16 - ((p - min) / range) * 12;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg width="52" height="18" viewBox="0 0 52 18" className="inline-block overflow-visible">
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

export default function CurrencyDashboard() {
  const [base, setBase] = useState<BaseCurrency>("USD");
  const [search, setSearch] = useState("");
  const [perfFilter, setPerfFilter] = useState<PerfFilter>("all");
  const [sortBy, setSortBy] = useState<SortField>("change24h");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  // Converter state
  const [amountInput, setAmountInput] = useState<string>("1000");
  const [fromCode, setFromCode] = useState<string>("USD");
  const [toCode, setToCode] = useState<string>("NGN");

  const toggleSort = (field: SortField) => {
    if (sortBy === field) {
      setSortDir((prev) => (prev === "desc" ? "asc" : "desc"));
    } else {
      setSortBy(field);
      setSortDir(field === "name" ? "asc" : "desc");
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DEMO_RATES.filter((c) => {
      if (perfFilter === "up" && c.change24h < 0) return false;
      if (perfFilter === "down" && c.change24h >= 0) return false;
      if (
        q &&
        !c.code.toLowerCase().includes(q) &&
        !c.name.toLowerCase().includes(q) &&
        !c.country.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === "name") {
        return sortDir === "asc"
          ? a.code.localeCompare(b.code)
          : b.code.localeCompare(a.code);
      }
      const key = sortBy === "rate" ? "rateToUSD" : sortBy;
      return sortDir === "desc" ? b[key] - a[key] : a[key] - b[key];
    });
  }, [search, perfFilter, sortBy, sortDir]);

  const gainersCount = filtered.filter((c) => c.change24h >= 0).length;
  const losersCount = filtered.length - gainersCount;
  const breadthPct = filtered.length > 0 ? Math.round((gainersCount / filtered.length) * 100) : 50;
  const strongest = [...DEMO_RATES].sort((a, b) => b.change24h - a.change24h)[0];
  const weakest = [...DEMO_RATES].sort((a, b) => a.change24h - b.change24h)[0];

  // Converter math
  const numericAmount = Math.max(0, parseFloat(amountInput) || 0);
  const fromCur = CONVERTER_OPTIONS.find((c) => c.code === fromCode) ?? CONVERTER_OPTIONS[0];
  const toCur = CONVERTER_OPTIONS.find((c) => c.code === toCode) ?? CONVERTER_OPTIONS[3];
  const unitRate = toCur.rateToUSD / fromCur.rateToUSD;
  const inverseRate = fromCur.rateToUSD / toCur.rateToUSD;
  const convertedValue = numericAmount * unitRate;

  const swapCurrencies = () => {
    setFromCode(toCode);
    setToCode(fromCode);
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortBy !== field) return <ArrowUpDown className="w-3 h-3 text-ink-300 inline ml-1" />;
    return sortDir === "desc" ? (
      <ArrowDown className="w-3 h-3 text-brand-600 inline ml-1" />
    ) : (
      <ArrowUp className="w-3 h-3 text-brand-600 inline ml-1" />
    );
  };

  return (
    <div className="space-y-3">
      {/* 4-Card FX Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="card px-4 py-3">
          <p className="text-[10px] font-semibold text-ink-400 uppercase tracking-wider">
            Tracked Currencies
          </p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-lg font-bold font-tabular text-ink-900">{filtered.length}</span>
            <span className="text-[11px] text-ink-500">Base: {base}</span>
          </div>
        </div>

        <div className="card px-4 py-3">
          <p className="text-[10px] font-semibold text-ink-400 uppercase tracking-wider">
            24h FX Breadth
          </p>
          <div className="flex items-center justify-between mt-1 text-xs font-tabular font-semibold">
            <span className="text-finance-up">{gainersCount} Up</span>
            <span className="text-finance-down">{losersCount} Down</span>
          </div>
          <div className="w-full h-1.5 bg-red-100 rounded-full overflow-hidden mt-1.5">
            <div className="h-full bg-finance-up transition-all" style={{ width: `${breadthPct}%` }} />
          </div>
        </div>

        <div className="card px-4 py-3">
          <p className="text-[10px] font-semibold text-ink-400 uppercase tracking-wider">
            Strongest (24h)
          </p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-sm font-bold text-ink-900">
              {strongest.code}{" "}
              <span className="text-[10px] font-normal text-ink-400">{strongest.country}</span>
            </span>
            <span className="change-up font-tabular">{formatPercent(strongest.change24h)}</span>
          </div>
        </div>

        <div className="card px-4 py-3">
          <p className="text-[10px] font-semibold text-ink-400 uppercase tracking-wider">
            Weakest (24h)
          </p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-sm font-bold text-ink-900">
              {weakest.code}{" "}
              <span className="text-[10px] font-normal text-ink-400">{weakest.country}</span>
            </span>
            <span className="change-down font-tabular">{formatPercent(weakest.change24h)}</span>
          </div>
        </div>
      </div>

      {/* 12-Column FX Table + Interactive Converter */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        {/* Left: FX Table (9 cols) */}
        <div className="lg:col-span-9 card overflow-hidden">
          {/* Unified Toolbar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 px-3 py-2.5 border-b border-surface-200 bg-surface-100/60">
            <div className="flex items-center gap-2 flex-wrap">
              {/* Base currency toggle */}
              <div className="flex items-center gap-1 bg-white border border-surface-200 rounded-md p-0.5">
                {(["USD", "EUR", "GBP"] as BaseCurrency[]).map((b) => (
                  <button
                    key={b}
                    onClick={() => setBase(b)}
                    className={cn(
                      "px-2.5 py-1 rounded text-xs font-semibold transition-colors",
                      base === b
                        ? "bg-brand-600 text-white"
                        : "text-ink-600 hover:bg-brand-50 hover:text-brand-700"
                    )}
                  >
                    {b}
                  </button>
                ))}
              </div>

              {/* 24h performance filter */}
              <div className="flex items-center gap-1">
                {(
                  [
                    { key: "all", label: "All" },
                    { key: "up", label: "Strengthening" },
                    { key: "down", label: "Weakening" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setPerfFilter(f.key)}
                    className={cn(
                      "px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors border",
                      perfFilter === f.key
                        ? "bg-brand-50 text-brand-700 border-brand-200"
                        : "bg-white text-ink-600 border-surface-200 hover:bg-surface-50"
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative flex-1 md:max-w-xs">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ink-400" />
              <input
                type="text"
                placeholder="Search code, currency, country..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-white rounded-md border border-surface-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-400/30 focus:border-brand-500 transition-all"
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-200 bg-surface-100/80">
                  <th
                    onClick={() => toggleSort("name")}
                    className="text-left text-[10px] font-semibold text-ink-500 hover:text-ink-900 uppercase tracking-wider px-4 py-2.5 cursor-pointer select-none"
                  >
                    Currency <SortIcon field="name" />
                  </th>
                  <th className="text-center text-[10px] font-semibold text-ink-400 uppercase tracking-wider px-3 py-2.5">
                    30D Trend
                  </th>
                  <th
                    onClick={() => toggleSort("rate")}
                    className="text-right text-[10px] font-semibold text-ink-500 hover:text-ink-900 uppercase tracking-wider px-3 py-2.5 cursor-pointer select-none"
                  >
                    1 {base} = <SortIcon field="rate" />
                  </th>
                  <th className="text-right text-[10px] font-semibold text-ink-400 uppercase tracking-wider px-3 py-2.5">
                    Inverse ({base})
                  </th>
                  <th
                    onClick={() => toggleSort("change24h")}
                    className="text-right text-[10px] font-semibold text-ink-500 hover:text-ink-900 uppercase tracking-wider px-3 py-2.5 cursor-pointer select-none"
                  >
                    24h <SortIcon field="change24h" />
                  </th>
                  <th
                    onClick={() => toggleSort("change7d")}
                    className="text-right text-[10px] font-semibold text-ink-500 hover:text-ink-900 uppercase tracking-wider px-3 py-2.5 cursor-pointer select-none"
                  >
                    7d <SortIcon field="change7d" />
                  </th>
                  <th
                    onClick={() => toggleSort("change30d")}
                    className="text-right text-[10px] font-semibold text-ink-500 hover:text-ink-900 uppercase tracking-wider px-4 py-2.5 cursor-pointer select-none"
                  >
                    30d <SortIcon field="change30d" />
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((cur) => {
                  const convertedRate = cur.rateToUSD / BASE_TO_USD[base];
                  const inverse = 1 / convertedRate;
                  const isSelected = toCode === cur.code || fromCode === cur.code;

                  return (
                    <tr
                      key={cur.code}
                      onClick={() => {
                        setFromCode(base);
                        setToCode(cur.code);
                      }}
                      className={cn(
                        "border-b border-surface-100 hover:bg-surface-50 transition-colors cursor-pointer",
                        isSelected && "bg-brand-50/35"
                      )}
                      title={`Click to convert ${base} → ${cur.code}`}
                    >
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <span className="text-base">{cur.flagEmoji}</span>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-semibold text-ink-900">{cur.code}</span>
                              <span className="text-[10px] text-ink-400">{cur.symbol}</span>
                            </div>
                            <p className="text-[10px] text-ink-500">{cur.country}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <FXSparkline points={cur.spark} positive={cur.change30d >= 0} />
                      </td>
                      <td className="px-3 py-2.5 text-right font-tabular text-xs font-semibold text-ink-900">
                        {convertedRate.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: convertedRate < 10 ? 4 : 2,
                        })}
                      </td>
                      <td className="px-3 py-2.5 text-right font-tabular text-[11px] text-ink-500">
                        {inverse.toFixed(inverse < 0.01 ? 5 : 4)}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <span
                          className={cn(
                            "text-xs font-tabular font-medium px-1.5 py-0.5 rounded inline-flex items-center gap-0.5",
                            cur.change24h >= 0 ? "change-up" : "change-down"
                          )}
                        >
                          {cur.change24h >= 0 ? (
                            <TrendingUp className="w-2.5 h-2.5" />
                          ) : (
                            <TrendingDown className="w-2.5 h-2.5" />
                          )}
                          {formatPercent(cur.change24h)}
                        </span>
                      </td>
                      <td
                        className={cn(
                          "px-3 py-2.5 text-right font-tabular text-xs font-medium",
                          cur.change7d >= 0 ? "text-finance-up" : "text-finance-down"
                        )}
                      >
                        {formatPercent(cur.change7d)}
                      </td>
                      <td
                        className={cn(
                          "px-4 py-2.5 text-right font-tabular text-xs font-medium",
                          cur.change30d >= 0 ? "text-finance-up" : "text-finance-down"
                        )}
                      >
                        {formatPercent(cur.change30d)}
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-xs text-ink-400">
                      No currencies match your filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Interactive Currency Converter (3 cols) */}
        <div className="lg:col-span-3 card overflow-hidden lg:sticky lg:top-32">
          <div className="px-4 py-2.5 border-b border-surface-200 bg-surface-100/60 flex items-center gap-2">
            <Calculator className="w-4 h-4 text-brand-600" />
            <h2 className="text-xs font-semibold text-ink-900 uppercase tracking-wider">
              FX Converter
            </h2>
          </div>

          <div className="p-3.5 space-y-3">
            {/* Amount */}
            <div>
              <label className="block text-[10px] font-semibold text-ink-500 uppercase tracking-wider mb-1">
                Amount
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full px-3 py-2 bg-surface-100 rounded-md border border-surface-200 font-tabular text-sm font-semibold text-ink-900 focus:outline-none focus:ring-2 focus:ring-brand-400/30 focus:border-brand-500"
              />
              <div className="flex gap-1 mt-1.5">
                {["100", "1000", "10000", "100000"].map((preset) => (
                  <button
                    key={preset}
                    onClick={() => setAmountInput(preset)}
                    className={cn(
                      "flex-1 py-1 rounded text-[10px] font-tabular font-medium border transition-colors",
                      amountInput === preset
                        ? "bg-brand-50 text-brand-700 border-brand-200"
                        : "bg-white text-ink-500 border-surface-200 hover:bg-surface-100"
                    )}
                  >
                    {Number(preset).toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            {/* From / Swap / To */}
            <div className="space-y-2">
              <div>
                <label className="block text-[10px] font-semibold text-ink-500 uppercase tracking-wider mb-1">
                  From
                </label>
                <select
                  value={fromCode}
                  onChange={(e) => setFromCode(e.target.value)}
                  className="w-full px-2.5 py-2 bg-white rounded-md border border-surface-200 text-xs font-medium text-ink-900 focus:outline-none focus:ring-2 focus:ring-brand-400/30 focus:border-brand-500"
                >
                  {CONVERTER_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.code} — {opt.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-center">
                <button
                  onClick={swapCurrencies}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md border border-surface-200 bg-surface-100 hover:bg-brand-50 hover:border-brand-200 hover:text-brand-700 text-[11px] font-medium text-ink-600 transition-colors"
                  title="Swap currencies"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  Swap
                </button>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-ink-500 uppercase tracking-wider mb-1">
                  To
                </label>
                <select
                  value={toCode}
                  onChange={(e) => setToCode(e.target.value)}
                  className="w-full px-2.5 py-2 bg-white rounded-md border border-surface-200 text-xs font-medium text-ink-900 focus:outline-none focus:ring-2 focus:ring-brand-400/30 focus:border-brand-500"
                >
                  {CONVERTER_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.code} — {opt.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Result Card */}
            <div className="rounded-md bg-surface-50 border border-brand-200/80 p-3 space-y-1.5">
              <p className="text-[10px] font-semibold text-ink-500 uppercase tracking-wider">
                Converted Total
              </p>
              <p className="text-lg font-bold font-tabular text-ink-900 break-all">
                {toCur.symbol}{" "}
                {convertedValue.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: convertedValue < 10 ? 4 : 2,
                })}{" "}
                <span className="text-xs font-semibold text-brand-700">{toCur.code}</span>
              </p>
              <div className="pt-1.5 border-t border-surface-200 text-[10px] font-tabular text-ink-500 space-y-0.5">
                <p>
                  1 {fromCur.code} ={" "}
                  {unitRate.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: unitRate < 10 ? 4 : 2,
                  })}{" "}
                  {toCur.code}
                </p>
                <p>
                  1 {toCur.code} ={" "}
                  {inverseRate.toLocaleString("en-US", {
                    minimumFractionDigits: 4,
                    maximumFractionDigits: 6,
                  })}{" "}
                  {fromCur.code}
                </p>
              </div>
            </div>

            <p className="text-[10px] text-ink-400 leading-snug">
              Tip: Click any row in the FX table to load it directly into the converter.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
