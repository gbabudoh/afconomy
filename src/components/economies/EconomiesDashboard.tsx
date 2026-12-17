"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import type { EconomyRow } from "@/lib/economies-live";
import {
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Globe2,
  X,
} from "lucide-react";

type SortField =
  | "name"
  | "gdp"
  | "gdpGrowth"
  | "inflation"
  | "unemployment"
  | "debtToGdp"
  | "reserves";

interface EconomiesDashboardProps {
  economies: EconomyRow[];
}

export default function EconomiesDashboard({ economies }: EconomiesDashboardProps) {
  const [region, setRegion] = useState<string>("all");
  const [search, setSearch] = useState<string>("");
  const [sortBy, setSortBy] = useState<SortField>("gdp");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [selectedCountry, setSelectedCountry] = useState<EconomyRow | null>(null);

  const regions = useMemo(() => {
    const unique = Array.from(new Set(economies.map((e) => e.region).filter(Boolean)));
    return ["all", ...unique];
  }, [economies]);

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
    return economies
      .filter((e) => {
        if (region !== "all" && e.region !== region) return false;
        if (
          q &&
          !e.name.toLowerCase().includes(q) &&
          !e.code.toLowerCase().includes(q) &&
          !e.region.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "name") {
          return sortDir === "asc"
            ? a.name.localeCompare(b.name)
            : b.name.localeCompare(a.name);
        }
        const av = a[sortBy];
        const bv = b[sortBy];
        if (av === null && bv === null) return 0;
        if (av === null) return 1;
        if (bv === null) return -1;
        return sortDir === "desc" ? bv - av : av - bv;
      });
  }, [economies, region, search, sortBy, sortDir]);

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
      {/* Unified Macro Table Card */}
      <div className="card overflow-hidden">
        {/* Control Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 px-3 py-2.5 border-b border-surface-200 bg-surface-100/60">
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-thin">
            {regions.map((r) => (
              <button
                key={r}
                onClick={() => setRegion(r)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors",
                  region === r
                    ? "bg-brand-600 text-white"
                    : "bg-white border border-surface-200 text-ink-600 hover:bg-brand-50 hover:text-brand-700"
                )}
              >
                {r === "all" && <Globe2 className="w-3 h-3 inline mr-1" />}
                {r === "all" ? `All Regions (${economies.length})` : r}
              </button>
            ))}
          </div>

          <div className="relative flex-1 lg:max-w-xs">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ink-400" />
            <input
              type="text"
              placeholder="Search country, ISO, region..."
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
                  Country <SortIcon field="name" />
                </th>
                <th
                  onClick={() => toggleSort("gdp")}
                  className="text-right text-[10px] font-semibold text-ink-500 hover:text-ink-900 uppercase tracking-wider px-3 py-2.5 cursor-pointer select-none"
                >
                  GDP ($B) <SortIcon field="gdp" />
                </th>
                <th className="text-right text-[10px] font-semibold text-ink-400 uppercase tracking-wider px-3 py-2.5">
                  GDP / Capita
                </th>
                <th
                  onClick={() => toggleSort("gdpGrowth")}
                  className="text-right text-[10px] font-semibold text-ink-500 hover:text-ink-900 uppercase tracking-wider px-3 py-2.5 cursor-pointer select-none"
                >
                  Growth <SortIcon field="gdpGrowth" />
                </th>
                <th
                  onClick={() => toggleSort("inflation")}
                  className="text-right text-[10px] font-semibold text-ink-500 hover:text-ink-900 uppercase tracking-wider px-3 py-2.5 cursor-pointer select-none"
                >
                  Inflation <SortIcon field="inflation" />
                </th>
                <th
                  onClick={() => toggleSort("unemployment")}
                  className="text-right text-[10px] font-semibold text-ink-500 hover:text-ink-900 uppercase tracking-wider px-3 py-2.5 cursor-pointer select-none"
                >
                  Unemp. <SortIcon field="unemployment" />
                </th>
                <th
                  onClick={() => toggleSort("debtToGdp")}
                  className="text-right text-[10px] font-semibold text-ink-500 hover:text-ink-900 uppercase tracking-wider px-3 py-2.5 cursor-pointer select-none"
                >
                  Debt/GDP <SortIcon field="debtToGdp" />
                </th>
                <th className="text-center text-[10px] font-semibold text-ink-400 uppercase tracking-wider px-3 py-2.5">
                  Rating
                </th>
                <th
                  onClick={() => toggleSort("reserves")}
                  className="text-right text-[10px] font-semibold text-ink-500 hover:text-ink-900 uppercase tracking-wider px-4 py-2.5 cursor-pointer select-none"
                >
                  Reserves ($B) <SortIcon field="reserves" />
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((eco) => {
                const gdpPerCapita =
                  eco.gdp !== null && eco.population !== null && eco.population > 0
                    ? Math.round((eco.gdp * 1e9) / (eco.population * 1e6))
                    : null;

                return (
                  <tr
                    key={eco.code}
                    onClick={() => setSelectedCountry(eco)}
                    className="border-b border-surface-100 hover:bg-surface-50 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <span className="text-base">{eco.flag}</span>
                        <div>
                          <p className="text-xs font-semibold text-ink-900">{eco.name}</p>
                          <p className="text-[10px] text-ink-400">
                            {eco.region}
                            {eco.dataYear ? ` · ${eco.dataYear}` : ""}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-right font-tabular text-xs font-semibold text-ink-900">
                      {eco.gdp !== null ? `$${eco.gdp.toLocaleString("en-US")}B` : "—"}
                    </td>
                    <td className="px-3 py-2.5 text-right font-tabular text-xs text-ink-600">
                      {gdpPerCapita !== null ? `$${gdpPerCapita.toLocaleString("en-US")}` : "—"}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      {eco.gdpGrowth !== null ? (
                        <span
                          className={cn(
                            "text-xs font-tabular font-semibold",
                            eco.gdpGrowth >= 5
                              ? "text-finance-up"
                              : eco.gdpGrowth >= 2
                                ? "text-finance-gold"
                                : "text-finance-down"
                          )}
                        >
                          {eco.gdpGrowth.toFixed(1)}%
                        </span>
                      ) : (
                        <span className="text-xs text-ink-400">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      {eco.inflation !== null ? (
                        <span
                          className={cn(
                            "text-xs font-tabular font-semibold",
                            eco.inflation <= 5
                              ? "text-finance-up"
                              : eco.inflation <= 10
                                ? "text-finance-gold"
                                : "text-finance-down"
                          )}
                        >
                          {eco.inflation.toFixed(1)}%
                        </span>
                      ) : (
                        <span className="text-xs text-ink-400">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right text-xs font-tabular text-ink-600">
                      {eco.unemployment !== null ? `${eco.unemployment.toFixed(1)}%` : "—"}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      {eco.debtToGdp !== null ? (
                        <div className="inline-flex items-center gap-2">
                          <div className="w-14 h-1.5 bg-surface-200 rounded-full overflow-hidden hidden sm:block">
                            <div
                              className={cn(
                                "h-full rounded-full",
                                eco.debtToGdp <= 40
                                  ? "bg-finance-up"
                                  : eco.debtToGdp <= 70
                                    ? "bg-finance-gold"
                                    : "bg-finance-down"
                              )}
                              style={{ width: `${Math.min(eco.debtToGdp, 100)}%` }}
                            />
                          </div>
                          <span
                            className={cn(
                              "text-xs font-tabular font-medium w-11 text-right",
                              eco.debtToGdp <= 40
                                ? "text-finance-up"
                                : eco.debtToGdp <= 70
                                  ? "text-finance-gold"
                                  : "text-finance-down"
                            )}
                          >
                            {eco.debtToGdp.toFixed(1)}%
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-ink-400">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <span className="text-[10px] font-semibold font-mono bg-surface-100 border border-surface-200 text-ink-700 px-1.5 py-0.5 rounded">
                        {eco.rating}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right font-tabular text-xs font-medium text-ink-700">
                      {eco.reserves !== null ? `$${eco.reserves.toLocaleString("en-US")}B` : "—"}
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-xs text-ink-400">
                    No economies match your current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Country Macro Snapshot Modal */}
      {selectedCountry && (
        <div
          className="fixed inset-0 z-50 bg-ink-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedCountry(null)}
        >
          <div
            className="bg-white border border-surface-200 rounded-md max-w-lg w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-surface-200 bg-surface-100/60 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg">{selectedCountry.flag}</span>
                <div>
                  <h2 className="text-sm font-bold text-ink-900">{selectedCountry.name}</h2>
                  <p className="text-[10px] text-ink-500">
                    {selectedCountry.region} · Sovereign Rating {selectedCountry.rating}
                    {selectedCountry.dataYear ? ` · Latest World Bank (${selectedCountry.dataYear})` : ""}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedCountry(null)}
                className="p-1 rounded hover:bg-surface-200 text-ink-500 hover:text-ink-900"
                aria-label="Close country snapshot"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div className="p-2.5 rounded border border-surface-200 bg-surface-50">
                <p className="text-[10px] text-ink-400 uppercase font-semibold">Nominal GDP</p>
                <p className="text-sm font-bold font-tabular text-ink-900 mt-0.5">
                  {selectedCountry.gdp !== null ? `$${selectedCountry.gdp}B` : "—"}
                </p>
              </div>
              <div className="p-2.5 rounded border border-surface-200 bg-surface-50">
                <p className="text-[10px] text-ink-400 uppercase font-semibold">GDP Growth</p>
                <p className="text-sm font-bold font-tabular text-ink-900 mt-0.5">
                  {selectedCountry.gdpGrowth !== null ? `${selectedCountry.gdpGrowth.toFixed(1)}%` : "—"}
                </p>
              </div>
              <div className="p-2.5 rounded border border-surface-200 bg-surface-50">
                <p className="text-[10px] text-ink-400 uppercase font-semibold">Inflation</p>
                <p className="text-sm font-bold font-tabular text-ink-900 mt-0.5">
                  {selectedCountry.inflation !== null ? `${selectedCountry.inflation.toFixed(1)}%` : "—"}
                </p>
              </div>
              <div className="p-2.5 rounded border border-surface-200 bg-surface-50">
                <p className="text-[10px] text-ink-400 uppercase font-semibold">Debt / GDP</p>
                <p className="text-sm font-bold font-tabular text-ink-900 mt-0.5">
                  {selectedCountry.debtToGdp !== null ? `${selectedCountry.debtToGdp.toFixed(1)}%` : "—"}
                </p>
              </div>
              <div className="p-2.5 rounded border border-surface-200 bg-surface-50">
                <p className="text-[10px] text-ink-400 uppercase font-semibold">FX Reserves</p>
                <p className="text-sm font-bold font-tabular text-ink-900 mt-0.5">
                  {selectedCountry.reserves !== null ? `$${selectedCountry.reserves}B` : "—"}
                </p>
              </div>
              <div className="p-2.5 rounded border border-surface-200 bg-surface-50">
                <p className="text-[10px] text-ink-400 uppercase font-semibold">Population</p>
                <p className="text-sm font-bold font-tabular text-ink-900 mt-0.5">
                  {selectedCountry.population !== null ? `${selectedCountry.population}M` : "—"}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
