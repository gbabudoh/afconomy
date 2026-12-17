import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AFRICAN_CURRENCIES } from "@/data/currencies";

async function fetchLivePublicFX(base: string) {
  const safeBase = ["USD", "EUR", "GBP"].includes(base.toUpperCase())
    ? base.toUpperCase()
    : "USD";

  try {
    const res = await fetch(`https://open.er-api.com/v6/latest/${safeBase}`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return [];
    const json = await res.json();
    const rates: Record<string, number> = json?.rates || {};

    return AFRICAN_CURRENCIES.filter((c) => typeof rates[c.code] === "number").map(
      (c) => ({
        id: c.code,
        code: c.code,
        name: c.name,
        symbol: c.symbol,
        country: c.country,
        rate: Number(rates[c.code].toFixed(rates[c.code] < 10 ? 4 : 2)),
        change24h: 0,
        changePercent24h: 0,
        high24h: 0,
        low24h: 0,
        baseCurrency: safeBase,
      })
    );
  } catch {
    return [];
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const base = searchParams.get("base") || "USD";

  if (!process.env.DATABASE_URL) {
    const live = await fetchLivePublicFX(base);
    return NextResponse.json({ data: live, base, source: "open.er-api.com" });
  }

  try {
    const currencies = await prisma.currency.findMany({
      where: { isActive: true },
      include: {
        rates: {
          where: { baseCurrency: base },
          orderBy: { timestamp: "desc" },
          take: 1,
        },
      },
      orderBy: { code: "asc" },
    });

    if (currencies.length === 0) {
      const live = await fetchLivePublicFX(base);
      return NextResponse.json({ data: live, base, source: "open.er-api.com" });
    }

    const data = currencies.map((c) => {
      const latest = c.rates[0];
      return {
        id: c.id,
        code: c.code,
        name: c.name,
        symbol: c.symbol,
        country: c.country,
        rate: latest?.rate || 0,
        change24h: latest?.change24h || 0,
        changePercent24h: latest?.changePercent24h || 0,
        high24h: latest?.high24h || 0,
        low24h: latest?.low24h || 0,
        baseCurrency: base,
      };
    });

    return NextResponse.json({ data, base });
  } catch (error) {
    console.warn("Currencies API fallback:", error instanceof Error ? error.message : error);
    const live = await fetchLivePublicFX(base);
    return NextResponse.json({ data: live, base, source: "open.er-api.com" });
  }
}
