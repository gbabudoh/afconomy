import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getLiveAfricanNewsRSS } from "@/lib/news-live";
import NewsHub, { NewsArticleItem } from "@/components/news/NewsHub";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "News",
  description: "Live financial, economic, and business news feed from across Africa.",
};

async function getLiveNews(): Promise<NewsArticleItem[]> {
  if (!process.env.DATABASE_URL) {
    return getLiveAfricanNewsRSS();
  }

  try {
    const articles = await prisma.newsArticle.findMany({
      where: { isPublished: true },
      include: {
        _count: { select: { comments: true } },
      },
      orderBy: { publishedAt: "desc" },
      take: 40,
    });

    if (articles.length === 0) {
      return getLiveAfricanNewsRSS();
    }

    return articles.map((a) => ({
      id: a.id,
      title: a.title,
      slug: a.slug,
      summary: a.summary,
      content: a.content,
      category: String(a.category),
      countries: a.countries,
      tags: a.tags,
      source: a.source,
      sourceUrl: a.sourceUrl,
      authorName: a.authorName,
      isBreaking: a.isBreaking,
      isFeatured: a.isFeatured,
      imageUrl: a.imageUrl,
      publishedAt: a.publishedAt.toISOString(),
      commentCount: a._count.comments,
      viewCount: a.viewCount,
    }));
  } catch (error) {
    console.warn("News data fallback to RSS:", error instanceof Error ? error.message : error);
    return getLiveAfricanNewsRSS();
  }
}

export default async function NewsPage() {
  const articles = await getLiveNews();
  const breakingCount = articles.filter((a) => a.isBreaking).length;

  return (
    <div className="w-full px-3 lg:px-5 py-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
        <div>
          <h1 className="text-lg font-bold text-ink-900 tracking-tight">Afconomy News</h1>
          <p className="text-xs text-ink-500">
            Live financial, economic, and policy intelligence from across Africa
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-600 bg-white border border-surface-200 px-2.5 py-1 rounded-md self-start sm:self-auto">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              breakingCount > 0 ? "bg-live animate-pulse-live" : "bg-finance-up"
            }`}
          />
          {breakingCount > 0 ? `${breakingCount} Breaking Alerts` : `${articles.length} Stories`}
        </span>
      </div>

      <NewsHub initialArticles={articles} />
    </div>
  );
}
