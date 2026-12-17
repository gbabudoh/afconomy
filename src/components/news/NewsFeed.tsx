"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn, formatDate } from "@/lib/utils";
import { Newspaper, ArrowRight, Zap, TrendingUp, Landmark, Briefcase } from "lucide-react";

type NewsCat = "all" | "breaking" | "markets" | "economy" | "business";

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  category: string;
  source: string | null;
  publishedAt: string;
  isBreaking: boolean;
  countries: string[];
}

const NEWS_CATEGORIES: { key: NewsCat; label: string; icon: React.ElementType }[] = [
  { key: "all", label: "All", icon: Newspaper },
  { key: "breaking", label: "Breaking", icon: Zap },
  { key: "markets", label: "Markets", icon: TrendingUp },
  { key: "economy", label: "Economy", icon: Landmark },
  { key: "business", label: "Business", icon: Briefcase },
];

export default function NewsFeed() {
  const [cat, setCat] = useState<NewsCat>("all");
  const [articles, setArticles] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadNews = async () => {
      try {
        const res = await fetch("/api/news?limit=10", { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        if (active && Array.isArray(json.data)) {
          setArticles(json.data);
        }
      } catch {
        // Keep empty state if API is unreachable
      } finally {
        if (active) setLoading(false);
      }
    };
    loadNews();
    return () => {
      active = false;
    };
  }, []);

  const filtered =
    cat === "all"
      ? articles
      : articles.filter((n) =>
          cat === "breaking" ? n.isBreaking : n.category.toLowerCase() === cat
        );

  return (
    <div className="card h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-surface-200">
        <div className="flex items-center gap-2">
          <Newspaper className="w-4 h-4 text-brand-500" />
          <h2 className="text-xs font-semibold text-ink-900 uppercase tracking-wider">Latest News</h2>
        </div>
        <Link href="/news" className="text-xs text-brand-600 font-medium hover:text-brand-700 flex items-center gap-1">
          All News <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Category tabs */}
      <div className="flex gap-1 px-3 py-2 border-b border-surface-200 bg-surface-100/50 overflow-x-auto scrollbar-thin">
        {NEWS_CATEGORIES.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setCat(key)}
            className={cn(
              "flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors",
              cat === key
                ? "bg-brand-600 text-white"
                : "bg-white border border-surface-200 text-ink-600 hover:bg-brand-50 hover:text-brand-700"
            )}
          >
            <Icon className="w-3 h-3" />
            {label}
          </button>
        ))}
      </div>

      {/* News list */}
      <div className="divide-y divide-surface-100 flex-1">
        {loading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-1.5">
                <div className="h-3 w-20 skeleton" />
                <div className="h-4 w-full skeleton" />
                <div className="h-3 w-3/4 skeleton" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-ink-400">
            No published news articles available.
          </div>
        ) : (
          filtered.map((article) => (
            <Link
              key={article.id}
              href="/news"
              className="block px-4 py-3 hover:bg-surface-50 transition-colors"
            >
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {article.isBreaking && (
                      <span className="text-[9px] font-bold text-breaking uppercase tracking-wider flex items-center gap-1">
                        <Zap className="w-2.5 h-2.5" /> Breaking
                      </span>
                    )}
                    <span className="text-[10px] font-medium text-ink-400 uppercase tracking-wider">
                      {article.category}
                    </span>
                    {article.countries.length > 0 && (
                      <span className="text-[10px] text-ink-300">
                        {article.countries.join(" ")}
                      </span>
                    )}
                  </div>
                  <h3 className="text-xs font-semibold text-ink-900 leading-snug mb-1 line-clamp-2">
                    {article.title}
                  </h3>
                  <p className="text-[11px] text-ink-500 leading-relaxed line-clamp-2 mb-1.5">
                    {article.summary}
                  </p>
                  <div className="flex items-center gap-2 text-[10px] text-ink-400">
                    <span>{article.source || "Afconomy"}</span>
                    <span>·</span>
                    <span>{formatDate(article.publishedAt, "relative")}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
