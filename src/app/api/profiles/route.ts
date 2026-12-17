import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const industry = searchParams.get("industry") || searchParams.get("sector");
  const country = searchParams.get("country");
  const search = searchParams.get("q")?.trim();
  const limit = Math.min(parseInt(searchParams.get("limit") || "24", 10), 100);
  const offset = Math.max(parseInt(searchParams.get("offset") || "0", 10), 0);

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ data: [], total: 0, limit, offset });
  }

  try {
    const where: Prisma.BusinessProfileWhereInput = {};
    if (industry && industry !== "All") {
      where.industry = { contains: industry, mode: "insensitive" };
    }
    if (country) {
      where.country = { equals: country, mode: "insensitive" };
    }
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { company: { contains: search, mode: "insensitive" } },
        { title: { contains: search, mode: "insensitive" } },
        { industry: { contains: search, mode: "insensitive" } },
      ];
    }

    const [profiles, total] = await Promise.all([
      prisma.businessProfile.findMany({
        where,
        include: {
          _count: { select: { deals: true, achievements: true } },
        },
        orderBy: [{ isFeatured: "desc" }, { netWorthUSD: "desc" }, { name: "asc" }],
        take: limit,
        skip: offset,
      }),
      prisma.businessProfile.count({ where }),
    ]);

    const data = profiles.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      title: p.title,
      company: p.company,
      bio: p.bio,
      fullBio: p.fullBio,
      industry: p.industry,
      country: p.country,
      city: p.city,
      netWorth: p.netWorth,
      netWorthUSD: p.netWorthUSD ? Number(p.netWorthUSD) : null,
      isVerified: p.isVerified,
      isFeatured: p.isFeatured,
      avatarUrl: p.avatarUrl,
      website: p.website,
      linkedin: p.linkedin,
      twitter: p.twitter,
      viewCount: p.viewCount,
      dealCount: p._count.deals,
      achievementCount: p._count.achievements,
    }));

    return NextResponse.json({ data, total, limit, offset });
  } catch (error) {
    console.warn("Profiles API unavailable:", error instanceof Error ? error.message : error);
    return NextResponse.json({ data: [], total: 0, limit, offset });
  }
}
