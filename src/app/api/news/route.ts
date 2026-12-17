import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { NewsCategory, Prisma } from "@prisma/client";
import { getLiveAfricanNewsRSS } from "@/lib/news-live";

function filterRSS(
  items: Awaited<ReturnType<typeof getLiveAfricanNewsRSS>>,
  category: string | null,
  country: string | null,
  search: string | undefined,
  isBreaking: boolean,
  limit: number,
  offset: number
) {
  const q = search?.toLowerCase();
  const filtered = items.filter((a) => {
    if (category && category !== "ALL" && a.category !== category) return false;
    if (country && !a.countries.includes(country.toUpperCase())) return false;
    if (isBreaking && !a.isBreaking) return false;
    if (q && !a.title.toLowerCase().includes(q) && !a.summary.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  return {
    data: filtered.slice(offset, offset + limit),
    total: filtered.length,
    limit,
    offset,
    source: "rss",
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const country = searchParams.get("country");
  const search = searchParams.get("q")?.trim();
  const isBreaking = searchParams.get("breaking") === "true";
  const limit = Math.min(parseInt(searchParams.get("limit") || "20", 10), 50);
  const offset = Math.max(parseInt(searchParams.get("offset") || "0", 10), 0);

  if (!process.env.DATABASE_URL) {
    const rss = await getLiveAfricanNewsRSS();
    return NextResponse.json(filterRSS(rss, category, country, search, isBreaking, limit, offset));
  }

  try {
    const where: Prisma.NewsArticleWhereInput = { isPublished: true };

    if (category && Object.values(NewsCategory).includes(category as NewsCategory)) {
      where.category = category as NewsCategory;
    }
    if (country) {
      where.countries = { has: country.toUpperCase() };
    }
    if (isBreaking) {
      where.isBreaking = true;
    }
    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { summary: { contains: search, mode: "insensitive" } },
      ];
    }

    const [articles, total] = await Promise.all([
      prisma.newsArticle.findMany({
        where,
        include: {
          _count: { select: { comments: true } },
        },
        orderBy: { publishedAt: "desc" },
        take: limit,
        skip: offset,
      }),
      prisma.newsArticle.count({ where }),
    ]);

    if (articles.length === 0 && !search && !country) {
      const rss = await getLiveAfricanNewsRSS();
      return NextResponse.json(filterRSS(rss, category, country, search, isBreaking, limit, offset));
    }

    const data = articles.map((a) => ({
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

    return NextResponse.json({ data, total, limit, offset });
  } catch (error) {
    console.warn("News API fallback to RSS:", error instanceof Error ? error.message : error);
    const rss = await getLiveAfricanNewsRSS();
    return NextResponse.json(filterRSS(rss, category, country, search, isBreaking, limit, offset));
  }
}
