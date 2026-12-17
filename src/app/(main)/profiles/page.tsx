import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import ProfilesDirectory, {
  BusinessProfileItem,
} from "@/components/profiles/ProfilesDirectory";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Business Profiles",
  description: "Africa's business leaders, entrepreneurs, and dealmakers.",
};

async function getLiveProfiles(): Promise<BusinessProfileItem[]> {
  if (!process.env.DATABASE_URL) {
    return [];
  }

  try {
    const profiles = await prisma.businessProfile.findMany({
      include: {
        _count: { select: { deals: true, achievements: true } },
      },
      orderBy: [{ isFeatured: "desc" }, { netWorthUSD: "desc" }, { name: "asc" }],
      take: 100,
    });

    return profiles.map((p) => ({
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
  } catch (error) {
    console.warn(
      "Profiles data unavailable:",
      error instanceof Error ? error.message : error
    );
    return [];
  }
}

export default async function ProfilesPage() {
  const profiles = await getLiveProfiles();

  return (
    <div className="w-full px-3 lg:px-5 py-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
        <div>
          <h1 className="text-lg font-bold text-ink-900 tracking-tight">
            Business Profiles
          </h1>
          <p className="text-xs text-ink-500">
            Africa&apos;s business leaders, entrepreneurs, institutional executives, and dealmakers
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-600 bg-white border border-surface-200 px-2.5 py-1 rounded-md self-start sm:self-auto">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              profiles.length > 0 ? "bg-finance-up animate-pulse-live" : "bg-ink-300"
            }`}
          />
          {profiles.length} Active Profiles
        </span>
      </div>

      <ProfilesDirectory initialProfiles={profiles} />
    </div>
  );
}
