import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type"); // "all" | "live" | "schedule" | "recordings"

  if (!process.env.DATABASE_URL) {
    if (type === "all") {
      return NextResponse.json({ channels: [], schedule: [], recordings: [] });
    }
    return NextResponse.json({ data: [] });
  }

  try {
    if (type === "all") {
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

      return NextResponse.json({ channels, schedule, recordings });
    }

    if (type === "live" || !type) {
      const channels = await prisma.tVChannel.findMany({
        orderBy: [{ isLive: "desc" }, { viewerCount: "desc" }, { name: "asc" }],
      });
      return NextResponse.json({ data: channels });
    }

    if (type === "schedule") {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);

      const schedule = await prisma.tVSchedule.findMany({
        where: { startTime: { gte: startOfDay, lte: endOfDay } },
        include: { channel: { select: { name: true, slug: true } } },
        orderBy: { startTime: "asc" },
      });
      return NextResponse.json({ data: schedule });
    }

    if (type === "recordings") {
      const limit = Math.min(parseInt(searchParams.get("limit") || "12", 10), 50);
      const recordings = await prisma.tVRecording.findMany({
        where: { isPublished: true },
        include: { channel: { select: { name: true, slug: true } } },
        orderBy: { publishedAt: "desc" },
        take: limit,
      });
      return NextResponse.json({ data: recordings });
    }

    return NextResponse.json({ error: "Invalid type parameter" }, { status: 400 });
  } catch (error) {
    console.error("TV API error:", error);
    return NextResponse.json({ error: "Failed to fetch TV data" }, { status: 500 });
  }
}
