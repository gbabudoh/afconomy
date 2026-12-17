import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import AfDECHub, { AfDECCommunityItem } from "@/components/afdec/AfDECHub";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AfDEC — Africa's Digital Exchange Community",
  description: "Chat, discuss, and connect with Africa's financial and economic community.",
};

async function getLiveCommunities(): Promise<AfDECCommunityItem[]> {
  if (!process.env.DATABASE_URL) {
    return [];
  }

  try {
    const communities = await prisma.community.findMany({
      where: { isPublic: true },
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
      take: 50,
    });

    return communities.map((c) => ({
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
  } catch (error) {
    console.warn(
      "AfDEC data unavailable:",
      error instanceof Error ? error.message : error
    );
    return [];
  }
}

export default async function AfDECPage() {
  const communities = await getLiveCommunities();

  return (
    <div className="w-full px-3 lg:px-5 py-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-ink-900 tracking-tight">AfDEC</h1>
            <span className="text-[9px] font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded border border-brand-200">
              LIVE HUB
            </span>
          </div>
          <p className="text-xs text-ink-500">
            Africa&apos;s Digital Exchange Community — where the continent&apos;s financial minds connect
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-600 bg-white border border-surface-200 px-2.5 py-1 rounded-md self-start sm:self-auto">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              communities.length > 0 ? "bg-finance-up animate-pulse-live" : "bg-ink-300"
            }`}
          />
          {communities.length} Public Communities
        </span>
      </div>

      <AfDECHub initialCommunities={communities} />
    </div>
  );
}
