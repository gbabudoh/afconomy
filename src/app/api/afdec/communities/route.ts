import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CommunityCategory, Prisma } from "@prisma/client";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const search = searchParams.get("q")?.trim();
  const limit = Math.min(parseInt(searchParams.get("limit") || "50", 10), 100);

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ data: [] });
  }

  try {
    const where: Prisma.CommunityWhereInput = { isPublic: true };
    if (
      category &&
      category !== "ALL" &&
      Object.values(CommunityCategory).includes(category as CommunityCategory)
    ) {
      where.category = category as CommunityCategory;
    }
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const communities = await prisma.community.findMany({
      where,
      include: {
        _count: { select: { members: true, channels: true } },
        channels: {
          orderBy: [{ isDefault: "desc" }, { name: "asc" }],
          include: {
            messages: {
              orderBy: { createdAt: "desc" },
              take: 10,
              include: {
                user: { select: { name: true, displayName: true } },
              },
            },
          },
        },
      },
      orderBy: [{ memberCount: "desc" }, { name: "asc" }],
      take: limit,
    });

    const data = communities.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      category: String(c.category),
      avatarUrl: c.avatarUrl,
      memberCount: Math.max(c.memberCount, c._count.members),
      isVerified: c.isVerified,
      rules: c.rules,
      tags: c.tags,
      channelCount: c._count.channels,
      channels: c.channels.map((ch) => ({
        id: ch.id,
        name: ch.name,
        slug: ch.slug,
        description: ch.description,
        isDefault: ch.isDefault,
        messages: ch.messages.map((m) => ({
          id: m.id,
          content: m.content,
          createdAt: m.createdAt.toISOString(),
          author: m.user.displayName || m.user.name || "Member",
        })),
      })),
    }));

    return NextResponse.json({ data });
  } catch (error) {
    console.warn("AfDEC API unavailable:", error instanceof Error ? error.message : error);
    return NextResponse.json({ data: [] });
  }
}
