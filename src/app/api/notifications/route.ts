import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ data: [], unreadCount: 0 });
  }

  try {
    const [notifications, breakingNews] = await Promise.all([
      prisma.notification.findMany({
        orderBy: { createdAt: "desc" },
        take: 15,
      }),
      prisma.newsArticle.findMany({
        where: { isPublished: true, isBreaking: true },
        orderBy: { publishedAt: "desc" },
        take: 5,
        select: {
          id: true,
          title: true,
          summary: true,
          category: true,
          publishedAt: true,
        },
      }),
    ]);

    const userAlerts = notifications.map((n) => ({
      id: n.id,
      title: n.title,
      message: n.message,
      type: String(n.type),
      link: n.link || "/",
      isRead: n.isRead,
      createdAt: n.createdAt.toISOString(),
      source: "notification" as const,
    }));

    const breakingAlerts = breakingNews.map((a) => ({
      id: `breaking-${a.id}`,
      title: `Breaking · ${a.category}`,
      message: a.title,
      type: "NEWS_BREAKING",
      link: "/news",
      isRead: false,
      createdAt: a.publishedAt.toISOString(),
      source: "breaking" as const,
    }));

    const combined = [...userAlerts, ...breakingAlerts].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    const unreadCount = combined.filter((item) => !item.isRead).length;

    return NextResponse.json({
      data: combined.slice(0, 20),
      unreadCount,
    });
  } catch (error) {
    console.warn(
      "Notifications API unavailable:",
      error instanceof Error ? error.message : error
    );
    return NextResponse.json({ data: [], unreadCount: 0 });
  }
}

export async function PATCH(request: NextRequest) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ ok: true });
  }

  try {
    const body = await request.json();
    const { id, markAll } = body as { id?: string; markAll?: boolean };

    if (markAll) {
      await prisma.notification.updateMany({
        where: { isRead: false },
        data: { isRead: true },
      });
      return NextResponse.json({ ok: true });
    }

    if (id && !id.startsWith("breaking-")) {
      await prisma.notification.update({
        where: { id },
        data: { isRead: true },
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.warn(
      "Notifications PATCH unavailable:",
      error instanceof Error ? error.message : error
    );
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
