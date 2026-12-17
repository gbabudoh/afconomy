import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import TVDashboard, {
  TVChannelItem,
  TVScheduleItem,
  TVRecordingItem,
} from "@/components/tv/TVDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "TV",
  description:
    "Live and recorded financial TV — market analysis, interviews, documentaries and panels on Africa's economy.",
};

async function getLiveTVData(): Promise<{
  channels: TVChannelItem[];
  schedule: TVScheduleItem[];
  recordings: TVRecordingItem[];
}> {
  if (!process.env.DATABASE_URL) {
    return { channels: [], schedule: [], recordings: [] };
  }

  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const [channels, schedule, recordings] = await Promise.all([
      prisma.tVChannel.findMany({
        orderBy: [{ isLive: "desc" }, { viewerCount: "desc" }, { name: "asc" }],
      }),
      prisma.tVSchedule.findMany({
        where: { startTime: { gte: startOfDay, lte: endOfDay } },
        include: { channel: { select: { name: true, slug: true } } },
        orderBy: { startTime: "asc" },
      }),
      prisma.tVRecording.findMany({
        where: { isPublished: true },
        include: { channel: { select: { name: true, slug: true } } },
        orderBy: { publishedAt: "desc" },
        take: 24,
      }),
    ]);

    return {
      channels: channels.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        logoUrl: c.logoUrl,
        streamUrl: c.streamUrl,
        isLive: c.isLive,
        viewerCount: c.viewerCount,
        category: String(c.category),
      })),
      schedule: schedule.map((s) => ({
        id: s.id,
        channelId: s.channelId,
        title: s.title,
        description: s.description,
        host: s.host,
        startTime: s.startTime.toISOString(),
        endTime: s.endTime.toISOString(),
        isLive: s.isLive,
        channel: s.channel,
      })),
      recordings: recordings.map((r) => ({
        id: r.id,
        channelId: r.channelId,
        title: r.title,
        slug: r.slug,
        description: r.description,
        videoUrl: r.videoUrl,
        thumbnailUrl: r.thumbnailUrl,
        duration: r.duration,
        host: r.host,
        category: String(r.category),
        viewCount: r.viewCount,
        publishedAt: r.publishedAt.toISOString(),
        channel: r.channel,
      })),
    };
  } catch (error) {
    console.warn("TV data unavailable:", error instanceof Error ? error.message : error);
    return { channels: [], schedule: [], recordings: [] };
  }
}

export default async function TVPage() {
  const { channels, schedule, recordings } = await getLiveTVData();
  const liveCount = channels.filter((c) => c.isLive).length;

  return (
    <div className="w-full px-3 lg:px-5 py-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
        <div>
          <h1 className="text-lg font-bold text-ink-900 tracking-tight">Afconomy TV</h1>
          <p className="text-xs text-ink-500">
            Live broadcast desk &amp; on-demand financial programming for Africa
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-600 bg-white border border-surface-200 px-2.5 py-1 rounded-md self-start sm:self-auto">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              liveCount > 0 ? "bg-live animate-pulse-live" : "bg-ink-300"
            }`}
          />
          {liveCount > 0 ? `${liveCount} Live Now` : "Broadcast Standby"}
        </span>
      </div>

      <TVDashboard
        initialChannels={channels}
        initialSchedule={schedule}
        initialRecordings={recordings}
      />
    </div>
  );
}
