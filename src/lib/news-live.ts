import type { NewsArticleItem } from "@/components/news/NewsHub";

interface RSSFeedSource {
  url: string;
  source: string;
  defaultCategory: string;
  countries: string[];
}

const RSS_SOURCES: RSSFeedSource[] = [
  {
    url: "https://allafrica.com/tools/headlines/rdf/business/headlines.rdf",
    source: "AllAfrica Business",
    defaultCategory: "ECONOMY",
    countries: ["AFRICA"],
  },
  {
    url: "https://nairametrics.com/feed/",
    source: "Nairametrics",
    defaultCategory: "MARKETS",
    countries: ["NG"],
  },
  {
    url: "https://techcabal.com/feed/",
    source: "TechCabal",
    defaultCategory: "TECH",
    countries: ["AFRICA"],
  },
];

function decodeEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#8217;|&#x2019;/g, "’")
    .replace(/&#8216;|&#x2018;/g, "‘")
    .replace(/&#8220;|&#x201C;/g, "“")
    .replace(/&#8221;|&#x201D;/g, "”")
    .replace(/&#8211;|&#x2013;/g, "–")
    .replace(/&#8212;|&#x2014;/g, "—")
    .replace(/&nbsp;/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTag(block: string, tag: string): string {
  const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  const match = block.match(regex);
  return match ? decodeEntities(match[1]) : "";
}

function inferCategory(title: string, fallback: string): string {
  const t = title.toLowerCase();
  if (/(stock|ngx|jse|egx|nse|shares|equity|bond|market|dividend)/.test(t)) return "MARKETS";
  if (/(inflation|gdp|central bank|cbn|rate|imf|world bank|economy|currency|fx|naira|rand|shilling)/.test(t)) return "ECONOMY";
  if (/(policy|regulation|tax|tariff|government|ministry|bill|act)/.test(t)) return "POLICY";
  if (/(fintech|startup|tech|ai|mobile money|digital|software)/.test(t)) return "TECH";
  return fallback;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export async function getLiveAfricanNewsRSS(): Promise<NewsArticleItem[]> {
  const settled = await Promise.allSettled(
    RSS_SOURCES.map(async (feed) => {
      const res = await fetch(feed.url, {
        headers: { "User-Agent": "Afconomy/1.0 (+https://afconomy.com)" },
        next: { revalidate: 600 },
        signal: AbortSignal.timeout(7000),
      });
      if (!res.ok) return [];
      const xml = await res.text();
      const itemBlocks = xml.match(/<item[\s\S]*?<\/item>/gi) || [];

      return itemBlocks.slice(0, 12).map((block, idx): NewsArticleItem | null => {
        const title = extractTag(block, "title");
        const link = extractTag(block, "link");
        const desc = extractTag(block, "description");
        const contentEncoded = extractTag(block, "content:encoded");
        const pubDateRaw = extractTag(block, "pubDate") || extractTag(block, "dc:date");

        if (!title) return null;
        const parsedDate = pubDateRaw ? new Date(pubDateRaw) : new Date();
        const publishedAt = Number.isNaN(parsedDate.getTime())
          ? new Date().toISOString()
          : parsedDate.toISOString();

        const summary = desc || title;
        const content = contentEncoded || desc || title;
        const category = inferCategory(title, feed.defaultCategory);

        return {
          id: `${slugify(feed.source)}-${idx}-${slugify(title).slice(0, 24)}`,
          title,
          slug: slugify(title),
          summary,
          content,
          category,
          countries: feed.countries,
          tags: [category.toLowerCase(), feed.source.toLowerCase().replace(/\s+/g, "-")],
          source: feed.source,
          sourceUrl: link || null,
          authorName: feed.source,
          isBreaking: false,
          isFeatured: false,
          imageUrl: null,
          publishedAt,
          commentCount: 0,
          viewCount: 0,
        };
      });
    })
  );

  const all: NewsArticleItem[] = [];
  for (const res of settled) {
    if (res.status === "fulfilled") {
      for (const item of res.value) {
        if (item) all.push(item);
      }
    }
  }

  all.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  // Mark top story as featured and top 3 newest stories as breaking wire
  return all.slice(0, 36).map((item, idx) => ({
    ...item,
    isFeatured: idx === 0,
    isBreaking: idx < 3,
  }));
}
