"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  Search,
  Verified,
  TrendingUp,
  Briefcase,
  LayoutGrid,
  List,
  RefreshCw,
  X,
  Globe,
  Award,
  Users,
} from "lucide-react";

export interface BusinessProfileItem {
  id: string;
  slug: string;
  name: string;
  title: string | null;
  company: string | null;
  bio: string | null;
  fullBio: string | null;
  industry: string | null;
  country: string | null;
  city: string | null;
  netWorth: string | null;
  netWorthUSD: number | null;
  isVerified: boolean;
  isFeatured: boolean;
  avatarUrl: string | null;
  website: string | null;
  linkedin: string | null;
  twitter: string | null;
  viewCount: number;
  dealCount: number;
  achievementCount: number;
}

type ViewMode = "grid" | "table";
type SortField = "netWorth" | "deals" | "name";

interface ProfilesDirectoryProps {
  initialProfiles: BusinessProfileItem[];
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() || "")
    .join("");
}

export default function ProfilesDirectory({ initialProfiles }: ProfilesDirectoryProps) {
  const [profiles, setProfiles] = useState<BusinessProfileItem[]>(initialProfiles);
  const [industry, setIndustry] = useState<string>("All");
  const [search, setSearch] = useState<string>("");
  const [sortBy, setSortBy] = useState<SortField>("netWorth");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [selectedProfile, setSelectedProfile] = useState<BusinessProfileItem | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const refreshLive = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/profiles?limit=100", { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      if (Array.isArray(json.data)) {
        setProfiles(json.data);
      }
    } catch {
      // Keep current state if background refresh fails
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const interval = setInterval(refreshLive, 60000);
    return () => clearInterval(interval);
  }, []);

  const industries = useMemo(() => {
    const set = new Set<string>();
    for (const p of profiles) {
      if (p.industry) set.add(p.industry);
    }
    return ["All", ...Array.from(set).sort()];
  }, [profiles]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return profiles
      .filter((p) => {
        if (industry !== "All" && p.industry !== industry) return false;
        if (
          q &&
          !p.name.toLowerCase().includes(q) &&
          !(p.company || "").toLowerCase().includes(q) &&
          !(p.title || "").toLowerCase().includes(q) &&
          !(p.country || "").toLowerCase().includes(q) &&
          !(p.industry || "").toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "name") return a.name.localeCompare(b.name);
        if (sortBy === "deals") return b.dealCount - a.dealCount;
        return (b.netWorthUSD ?? -1) - (a.netWorthUSD ?? -1);
      });
  }, [profiles, industry, search, sortBy]);

  const verifiedCount = profiles.filter((p) => p.isVerified).length;
  const totalDeals = profiles.reduce((sum, p) => sum + p.dealCount, 0);
  const industryCount = Math.max(industries.length - 1, 0);

  return (
    <div className="space-y-3">
      {/* 4-Card Directory KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="card px-4 py-3">
          <p className="text-[10px] font-semibold text-ink-400 uppercase tracking-wider">
            Tracked Leaders
          </p>
          <p className="text-lg font-bold font-tabular text-ink-900 mt-1">{profiles.length}</p>
        </div>
        <div className="card px-4 py-3">
          <p className="text-[10px] font-semibold text-ink-400 uppercase tracking-wider">
            Verified Profiles
          </p>
          <p className="text-lg font-bold font-tabular text-ink-900 mt-1">{verifiedCount}</p>
        </div>
        <div className="card px-4 py-3">
          <p className="text-[10px] font-semibold text-ink-400 uppercase tracking-wider">
            Tracked Deals
          </p>
          <p className="text-lg font-bold font-tabular text-ink-900 mt-1">{totalDeals}</p>
        </div>
        <div className="card px-4 py-3">
          <p className="text-[10px] font-semibold text-ink-400 uppercase tracking-wider">
            Industries Covered
          </p>
          <p className="text-lg font-bold font-tabular text-ink-900 mt-1">{industryCount}</p>
        </div>
      </div>

      {/* Unified Flat-Face Control Toolbar */}
      <div className="card p-2.5 space-y-2.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          <div className="relative flex-1 lg:max-w-md">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ink-400" />
            <input
              type="text"
              placeholder="Search leaders, companies, countries, industries..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-surface-100 rounded-md border border-surface-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-400/30 focus:border-brand-500 transition-all"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Sort */}
            <div className="flex items-center gap-1 bg-surface-100 border border-surface-200 rounded-md p-0.5">
              {(
                [
                  { key: "netWorth", label: "Net Worth" },
                  { key: "deals", label: "Deals" },
                  { key: "name", label: "A–Z" },
                ] as const
              ).map((s) => (
                <button
                  key={s.key}
                  onClick={() => setSortBy(s.key)}
                  className={cn(
                    "px-2.5 py-1 rounded text-[11px] font-medium transition-colors",
                    sortBy === s.key
                      ? "bg-brand-600 text-white"
                      : "text-ink-600 hover:text-ink-900"
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Grid / Table toggle */}
            <div className="flex items-center gap-0.5 bg-surface-100 border border-surface-200 rounded-md p-0.5">
              <button
                onClick={() => setViewMode("grid")}
                className={cn(
                  "p-1.5 rounded transition-colors",
                  viewMode === "grid" ? "bg-white text-ink-900" : "text-ink-500 hover:text-ink-800"
                )}
                aria-label="Grid view"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewMode("table")}
                className={cn(
                  "p-1.5 rounded transition-colors",
                  viewMode === "table" ? "bg-white text-ink-900" : "text-ink-500 hover:text-ink-800"
                )}
                aria-label="Table view"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              onClick={refreshLive}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-surface-200 bg-white hover:bg-surface-100 text-xs font-medium text-ink-600 transition-colors"
            >
              <RefreshCw className={cn("w-3.5 h-3.5", refreshing && "animate-spin")} />
              Sync
            </button>
          </div>
        </div>

        {/* Industry filter pills */}
        {industries.length > 1 && (
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-thin pt-1 border-t border-surface-100">
            {industries.map((ind) => (
              <button
                key={ind}
                onClick={() => setIndustry(ind)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors",
                  industry === ind
                    ? "bg-brand-600 text-white"
                    : "bg-surface-100 text-ink-600 hover:bg-brand-50 hover:text-brand-700"
                )}
              >
                {ind}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="card p-10 text-center">
          <Users className="w-8 h-8 text-ink-300 mx-auto mb-2" />
          <p className="text-sm font-semibold text-ink-800">No business profiles found</p>
          <p className="text-xs text-ink-500 mt-1">
            {profiles.length === 0
              ? "Connect your database and add BusinessProfile records to populate the directory."
              : "Try adjusting your search or industry filter."}
          </p>
        </div>
      ) : viewMode === "grid" ? (
        /* Grid View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedProfile(p)}
              className="card-hover p-3.5 text-left group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start gap-3 mb-2.5">
                  {p.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.avatarUrl}
                      alt={p.name}
                      className="w-11 h-11 rounded-md object-cover border border-surface-200 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-md bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-700 font-bold text-xs flex-shrink-0">
                      {getInitials(p.name)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <h3 className="text-xs font-semibold text-ink-900 truncate group-hover:text-brand-700 transition-colors">
                        {p.name}
                      </h3>
                      {p.isVerified && (
                        <Verified className="w-3.5 h-3.5 text-brand-600 flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-ink-500 truncate">
                      {[p.title, p.company].filter(Boolean).join(", ") || "Executive"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 mb-3 text-[10px] text-ink-500">
                  {p.country && (
                    <span className="bg-surface-100 border border-surface-200 px-1.5 py-0.5 rounded">
                      {p.country}
                    </span>
                  )}
                  {p.industry && (
                    <span className="bg-surface-100 border border-surface-200 px-1.5 py-0.5 rounded">
                      {p.industry}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-surface-100 w-full">
                {p.netWorth ? (
                  <div className="flex items-center gap-1">
                    <TrendingUp className="w-3 h-3 text-finance-up" />
                    <span className="text-xs font-semibold font-tabular text-ink-900">
                      {p.netWorth}
                    </span>
                  </div>
                ) : (
                  <span className="text-[10px] text-ink-400">Private</span>
                )}
                <div className="flex items-center gap-1 text-[10px] font-tabular text-ink-500">
                  <Briefcase className="w-3 h-3 text-ink-400" />
                  <span>{p.dealCount} deals</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        /* Table Directory View */
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-200 bg-surface-100/80">
                  <th className="text-left text-[10px] font-semibold text-ink-500 uppercase tracking-wider px-4 py-2.5">
                    Executive
                  </th>
                  <th className="text-left text-[10px] font-semibold text-ink-500 uppercase tracking-wider px-3 py-2.5">
                    Company
                  </th>
                  <th className="text-left text-[10px] font-semibold text-ink-500 uppercase tracking-wider px-3 py-2.5">
                    Industry
                  </th>
                  <th className="text-left text-[10px] font-semibold text-ink-500 uppercase tracking-wider px-3 py-2.5">
                    Country
                  </th>
                  <th className="text-right text-[10px] font-semibold text-ink-500 uppercase tracking-wider px-3 py-2.5">
                    Net Worth
                  </th>
                  <th className="text-right text-[10px] font-semibold text-ink-500 uppercase tracking-wider px-4 py-2.5">
                    Deals
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => setSelectedProfile(p)}
                    className="border-b border-surface-100 hover:bg-surface-50 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-ink-900">{p.name}</span>
                        {p.isVerified && <Verified className="w-3.5 h-3.5 text-brand-600" />}
                      </div>
                      <p className="text-[10px] text-ink-400">{p.title || "—"}</p>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-ink-700">{p.company || "—"}</td>
                    <td className="px-3 py-2.5 text-xs text-ink-600">{p.industry || "—"}</td>
                    <td className="px-3 py-2.5 text-xs text-ink-600">{p.country || "—"}</td>
                    <td className="px-3 py-2.5 text-right font-tabular text-xs font-semibold text-ink-900">
                      {p.netWorth || "Private"}
                    </td>
                    <td className="px-4 py-2.5 text-right font-tabular text-xs text-ink-600">
                      {p.dealCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Executive Dossier Modal */}
      {selectedProfile && (
        <div
          className="fixed inset-0 z-50 bg-ink-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedProfile(null)}
        >
          <div
            className="bg-white border border-surface-200 rounded-md max-w-lg w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-surface-200 bg-surface-100/60 flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-md bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-700 font-bold text-xs flex-shrink-0">
                  {getInitials(selectedProfile.name)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <h2 className="text-sm font-bold text-ink-900 truncate">
                      {selectedProfile.name}
                    </h2>
                    {selectedProfile.isVerified && (
                      <Verified className="w-3.5 h-3.5 text-brand-600 flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-ink-500 truncate">
                    {[selectedProfile.title, selectedProfile.company].filter(Boolean).join(", ")}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedProfile(null)}
                className="p-1 rounded hover:bg-surface-200 text-ink-500 hover:text-ink-900"
                aria-label="Close dossier"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div className="p-2.5 rounded border border-surface-200 bg-surface-50">
                  <p className="text-[10px] text-ink-400 uppercase font-semibold">Net Worth</p>
                  <p className="text-sm font-bold font-tabular text-ink-900 mt-0.5">
                    {selectedProfile.netWorth || "Private"}
                  </p>
                </div>
                <div className="p-2.5 rounded border border-surface-200 bg-surface-50">
                  <p className="text-[10px] text-ink-400 uppercase font-semibold">Deals</p>
                  <p className="text-sm font-bold font-tabular text-ink-900 mt-0.5">
                    {selectedProfile.dealCount}
                  </p>
                </div>
                <div className="p-2.5 rounded border border-surface-200 bg-surface-50">
                  <p className="text-[10px] text-ink-400 uppercase font-semibold">Achievements</p>
                  <p className="text-sm font-bold font-tabular text-ink-900 mt-0.5">
                    {selectedProfile.achievementCount}
                  </p>
                </div>
              </div>

              {(selectedProfile.fullBio || selectedProfile.bio) && (
                <p className="text-xs text-ink-700 leading-relaxed whitespace-pre-line">
                  {selectedProfile.fullBio || selectedProfile.bio}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-surface-100 text-[11px] text-ink-500">
                {selectedProfile.country && (
                  <span>
                    Location: {[selectedProfile.city, selectedProfile.country].filter(Boolean).join(", ")}
                  </span>
                )}
                {selectedProfile.industry && (
                  <>
                    <span>·</span>
                    <span>Industry: {selectedProfile.industry}</span>
                  </>
                )}
                {selectedProfile.website && (
                  <a
                    href={selectedProfile.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-brand-600 hover:text-brand-700 ml-auto font-medium"
                  >
                    <Globe className="w-3 h-3" />
                    Website
                  </a>
                )}
                {selectedProfile.achievementCount > 0 && !selectedProfile.website && (
                  <span className="inline-flex items-center gap-1 text-ink-400 ml-auto">
                    <Award className="w-3 h-3" />
                    Verified Record
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
