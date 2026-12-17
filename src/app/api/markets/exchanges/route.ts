import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AFRICAN_EXCHANGES } from "@/data/exchanges";

function getFallbackExchanges() {
  return AFRICAN_EXCHANGES.map((e) => ({
    id: e.shortName,
    name: e.name,
    mic: e.shortName,
    country: e.countryName,
    currency: e.currency,
    timezone: e.timezone,
    stockCount: 0,
    tradingHours: `${e.openTime}–${e.closeTime}`,
  }));
}

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ data: getFallbackExchanges() });
  }

  try {
    const exchanges = await prisma.stockExchange.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      include: { _count: { select: { stocks: true } } },
    });

    if (exchanges.length === 0) {
      return NextResponse.json({ data: getFallbackExchanges() });
    }

    const data = exchanges.map((e) => ({
      id: e.id,
      name: e.name,
      mic: e.mic,
      country: e.country,
      currency: e.currency,
      timezone: e.timezone,
      stockCount: e._count.stocks,
      tradingHours: e.tradingHours,
    }));

    return NextResponse.json({ data });
  } catch (error) {
    console.warn("Exchanges API fallback:", error instanceof Error ? error.message : error);
    return NextResponse.json({ data: getFallbackExchanges() });
  }
}
