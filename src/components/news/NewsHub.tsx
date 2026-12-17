"use client";

import { useEffect, useMemo, useState } from "react";
import { cn, formatDate } from "@/lib/utils";
import {
  Newspaper,
  Search,
  Zap,
  TrendingUp,
  Landmark,
  Briefcase,
  RefreshCw,
  Clock,
  Eye,
  X,
  ExternalLink,
  Tag,
} from "lucide-react";

export interface NewsArticleItem {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  category: string;
  countries: string[];
  tags: string[];
  source: string | null;
  sourceUrl: string | null;
  authorName: string | null;
  isBreaking: boolean;
  isFeatured: boolean;
  imageUrl: string | null;
  publishedAt: string;
  commentCount: number;
  viewCount: number;
}

interface NewsHubProps {
  initialArticles: NewsArticleItem[];
}

const CATEGORIES = [
  { key: "ALL", label: "All", icon: Newspaper },
  { key: "BREAKING", label: "Breaking", icon: Zap },
  { key: "MARKETS", label: "Markets", icon: TrendingUp },
  { key: "ECONOMY", label: "Economy", icon: Landmark },
  { key: "BUSINESS", label: "Business", icon: Briefcase },
  { key: "POLICY", label: "Policy", icon: Landmark },
  { key: "TECH", label: "Tech", icon: TrendingUp },
];

export default function NewsHub({ initialArticles }: NewsHubProps) {
  const [articles, setArticles] = useState<NewsArticleItem[]>(initialArticles);
  const [category, setCategory] = useState<string>("ALL");
  const [search, setSearch] = useState<string>("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [activeArticle, setActiveArticle] = useState<NewsArticleItem | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const refreshLive = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/news?limit=40", { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      if (Array.isArray(json.data)) {
        setArticles(json.data);
      }
    } catch {
      // Keep current articles if background refresh fails
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const interval = setInterval(refreshLive, 60000);
    return () => clearInterval(interval);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((a) => {
      if (category === "BREAKING" && !a.isBreaking) return false;
      if (category !== "ALL" && category !== "BREAKING" && a.category !== category) {
        return false;
      }
      if (selectedTag && !a.tags.includes(selectedTag)) return false;
      if (
        q &&
        !a.title.toLowerCase().includes(q) &&
        !a.summary.toLowerCase().includes(q) &&
        !(a.source || "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [articles, category, search, selectedTag]);

  const leadArticle =
    filtered.find((a) => a.isFeatured) ?? filtered[0] ?? null;
  const remainingArticles = leadArticle
    ? filtered.filter((a) => a.id !== leadArticle.id)
    : [];

  const breakingWire = useMemo(
    () => articles.filter((a) => a.isBreaking).slice(0, 8),
    [articles]
  );

  const mostRead = useMemo(
    () => [...articles].sort((a, b) => b.viewCount - a.viewCount).slice(0, 6),
    [articles]
  );

  const topTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of articles) {
      for (const t of a.tags) {
        counts.set(t, (counts.get(t) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([tag]) => tag);
  }, [articles]);

  return (
    <div className="space-y-3">
      {/* Unified Control Toolbar */}
      <div className="card p-2.5 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-thin">
          {CATEGORIES.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setCategory(key)}
              className={cn(
                "flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors",
                category === key
                  ? "bg-brand-600 text-white"
                  : "bg-surface-100 text-ink-600 hover:bg-brand-50 hover:text-brand-700"
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-72">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ink-400" />
            <input
              type="text"
              placeholder="Search headlines, topics, sources..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-surface-100 rounded-md border border-surface-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-400/30 focus:border-brand-500 transition-all"
            />
          </div>
          <button
            onClick={refreshLive}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-surface-200 bg-white hover:bg-surface-100 text-xs font-medium text-ink-600 transition-colors"
            title="Refresh live news wire"
          >
            <RefreshCw className={cn("w-3.5 h-3.5", refreshing && "animate-spin")} />
            Sync
          </button>
        </div>
      </div>

      {selectedTag && (
        <div className="flex items-center gap-2 text-xs text-ink-600">
          <span>Filtered by topic:</span>
          <button
            onClick={() => setSelectedTag(null)}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200 font-medium"
          >
            #{selectedTag}
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* 12-Column Editorial + Breaking Wire Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        {/* Main Editorial Feed (8 cols) */}
        <div className="lg:col-span-8 space-y-3">
          {filtered.length === 0 ? (
            <div className="card p-10 text-center">
              <Newspaper className="w-8 h-8 text-ink-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-ink-800">
                No published articles found
              </p>
              <p className="text-xs text-ink-500 mt-1">
                {articles.length === 0
                  ? "Connect your database and publish articles to populate the live newsroom."
                  : "Try clearing your search or switching category filters."}
              </p>
            </div>
          ) : (
            <>
              {/* Lead Story */}
              {leadArticle && (
                <article
                  onClick={() => setActiveArticle(leadArticle)}
                  className="card-hover overflow-hidden cursor-pointer group"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12">
                    {leadArticle.imageUrl && (
                      <div className="md:col-span-5 bg-surface-100 aspect-video md:aspect-auto">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={leadArticle.imageUrl}
                          alt={leadArticle.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div
                      className={cn(
                        "p-4 flex flex-col justify-between",
                        leadArticle.imageUrl ? "md:col-span-7" : "md:col-span-12"
                      )}
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          {leadArticle.isBreaking && (
                            <span className="live-badge text-[9px] py-0">
                              <span className="live-dot w-1 h-1" />
                              BREAKING
                            </span>
                          )}
                          <span className="text-[10px] font-bold uppercase tracking-wider text-brand-700 bg-brand-50 border border-brand-200 px-1.5 py-0.5 rounded">
                            {leadArticle.category}
                          </span>
                          {leadArticle.countries.slice(0, 3).map((c) => (
                            <span
                              key={c}
                              className="text-[10px] font-medium text-ink-500 bg-surface-100 px-1.5 py-0.5 rounded"
                            >
                              {c}
                            </span>
                          ))}
                        </div>

                        <h2 className="text-base md:text-lg font-bold text-ink-900 group-hover:text-brand-700 transition-colors leading-snug">
                          {leadArticle.title}
                        </h2>
                        <p className="text-xs text-ink-600 mt-2 line-clamp-3 leading-relaxed">
                          {leadArticle.summary}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-4 pt-2.5 border-t border-surface-100 text-[11px] text-ink-400">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-ink-700">
                            {leadArticle.authorName || leadArticle.source || "Afconomy Desk"}
                          </span>
                          <span>·</span>
                          <span>{formatDate(leadArticle.publishedAt)}</span>
                        </div>
                        <span className="inline-flex items-center gap-1 font-tabular">
                          <Eye className="w-3 h-3" />
                          {leadArticle.viewCount.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              )}

              {/* 2-Column Article Grid */}
              {remainingArticles.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {remainingArticles.map((article) => (
                    <article
                      key={article.id}
                      onClick={() => setActiveArticle(article)}
                      className="card-hover p-3.5 flex flex-col justify-between cursor-pointer group"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-1.5">
                            {article.isBreaking && (
                              <span className="inline-flex items-center gap-1 text-[9px] font-bold text-breaking uppercase">
                                <Zap className="w-2.5 h-2.5" />
                                Breaking
                              </span>
                            )}
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-500">
                              {article.category}
                            </span>
                          </div>
                          <span className="text-[10px] text-ink-400 font-tabular">
                            {formatDate(article.publishedAt)}
                          </span>
                        </div>

                        <h3 className="text-sm font-semibold text-ink-900 group-hover:text-brand-700 transition-colors leading-snug line-clamp-2">
                          {article.title}
                        </h3>
                        <p className="text-xs text-ink-500 mt-1.5 line-clamp-2 leading-relaxed">
                          {article.summary}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-3 pt-2 border-t border-surface-100 text-[10px] text-ink-400">
                        <span>{article.source || article.authorName || "Afconomy"}</span>
                        <span className="font-tabular flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {article.viewCount.toLocaleString()}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Right Rail: Breaking Wire + Most Read + Topics (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          {/* Breaking Wire */}
          <div className="card overflow-hidden">
            <div className="px-4 py-2.5 border-b border-surface-200 flex items-center justify-between bg-brand-50/50">
              <div className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-brand-600" />
                <h2 className="text-xs font-semibold text-ink-900 uppercase tracking-wider">
                  Breaking Wire
                </h2>
              </div>
              <span className="text-[10px] font-tabular text-ink-500">
                {breakingWire.length} active
              </span>
            </div>
            <div className="divide-y divide-surface-100">
              {breakingWire.length === 0 ? (
                <p className="p-4 text-xs text-ink-400 text-center">
                  No active breaking alerts.
                </p>
              ) : (
                breakingWire.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveArticle(item)}
                    className="w-full text-left px-4 py-2.5 hover:bg-surface-50 transition-colors block"
                  >
                    <div className="flex items-center gap-2 text-[10px] text-ink-400 mb-0.5">
                      <Clock className="w-3 h-3 text-brand-500" />
                      <span className="font-tabular">{formatDate(item.publishedAt)}</span>
                      <span>·</span>
                      <span className="font-semibold text-brand-700">{item.category}</span>
                    </div>
                    <p className="text-xs font-medium text-ink-900 hover:text-brand-700 line-clamp-2 leading-snug">
                      {item.title}
                    </p>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Most Read */}
          <div className="card overflow-hidden">
            <div className="px-4 py-2.5 border-b border-surface-200 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-brand-500" />
              <h2 className="text-xs font-semibold text-ink-900 uppercase tracking-wider">
                Most Read
              </h2>
            </div>
            <div className="divide-y divide-surface-100">
              {mostRead.length === 0 ? (
                <p className="p-4 text-xs text-ink-400 text-center">
                  No articles ranked yet.
                </p>
              ) : (
                mostRead.map((item, idx) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveArticle(item)}
                    className="w-full text-left px-4 py-2.5 hover:bg-surface-50 transition-colors flex items-start gap-2.5"
                  >
                    <span className="text-xs font-bold font-tabular text-brand-600 w-4 flex-shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-ink-900 line-clamp-2 leading-snug">
                        {item.title}
                      </p>
                      <p className="text-[10px] text-ink-400 mt-0.5 font-tabular">
                        {item.viewCount.toLocaleString()} views · {item.category}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Topics */}
          {topTags.length > 0 && (
            <div className="card overflow-hidden">
              <div className="px-4 py-2.5 border-b border-surface-200 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-brand-500" />
                <h2 className="text-xs font-semibold text-ink-900 uppercase tracking-wider">
                  Topics
                </h2>
              </div>
              <div className="p-3 flex flex-wrap gap-1.5">
                {topTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                    className={cn(
                      "px-2 py-1 rounded text-[11px] font-medium border transition-colors",
                      selectedTag === tag
                        ? "bg-brand-600 text-white border-brand-600"
                        : "bg-surface-100 text-ink-600 border-surface-200 hover:bg-brand-50 hover:text-brand-700"
                    )}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 bg-ink-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="bg-white border border-surface-200 rounded-md max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3 border-b border-surface-200 flex items-center justify-between bg-surface-100/60">
              <div className="flex items-center gap-2">
                {activeArticle.isBreaking && (
                  <span className="live-badge text-[9px] py-0">BREAKING</span>
                )}
                <span className="text-[11px] font-bold uppercase tracking-wider text-brand-700">
                  {activeArticle.category}
                </span>
              </div>
              <button
                onClick={() => setActiveArticle(null)}
                className="p-1 rounded hover:bg-surface-200 text-ink-500 hover:text-ink-900"
                aria-label="Close article"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto scrollbar-thin space-y-3">
              <h2 className="text-lg font-bold text-ink-900 leading-snug">
                {activeArticle.title}
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs text-ink-500">
                <span className="font-medium text-ink-700">
                  {activeArticle.authorName || activeArticle.source || "Afconomy Desk"}
                </span>
                <span>·</span>
                <span>{formatDate(activeArticle.publishedAt)}</span>
                <span>·</span>
                <span className="font-tabular">{activeArticle.viewCount.toLocaleString()} views</span>
              </div>

              {activeArticle.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeArticle.imageUrl}
                  alt={activeArticle.title}
                  className="w-full max-h-64 object-cover rounded border border-surface-200"
                />
              )}

              <p className="text-sm font-medium text-ink-700 bg-surface-50 border-l-2 border-brand-500 p-3 rounded-r">
                {activeArticle.summary}
              </p>

              <div className="text-sm text-ink-800 leading-relaxed whitespace-pre-line">
                {activeArticle.content}
              </div>

              {activeArticle.sourceUrl && (
                <a
                  href={activeArticle.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 hover:text-brand-700 pt-2"
                >
                  Original Source <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
