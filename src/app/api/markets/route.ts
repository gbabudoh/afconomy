import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const LIVE_AFRICAN_EQUITIES = [
  { yahoo: "MTN.JO", symbol: "MTN", name: "MTN Group Ltd", exchange: "JSE", sector: "Telecoms", currency: "ZAR" },
  { yahoo: "NPN.JO", symbol: "NPN", name: "Naspers Ltd", exchange: "JSE", sector: "Technology", currency: "ZAR" },
  { yahoo: "FSR.JO", symbol: "FSR", name: "FirstRand Ltd", exchange: "JSE", sector: "Banking", currency: "ZAR" },
  { yahoo: "SBK.JO", symbol: "SBK", name: "Standard Bank Group", exchange: "JSE", sector: "Banking", currency: "ZAR" },
  { yahoo: "SOL.JO", symbol: "SOL", name: "Sasol Ltd", exchange: "JSE", sector: "Energy", currency: "ZAR" },
  { yahoo: "GFI.JO", symbol: "GFI", name: "Gold Fields Ltd", exchange: "JSE", sector: "Mining", currency: "ZAR" },
  { yahoo: "COMI.CA", symbol: "COMI", name: "Commercial Intl Bank", exchange: "EGX", sector: "Banking", currency: "EGP" },
  { yahoo: "TMGH.CA", symbol: "TMGH", name: "Talaat Moustafa Group", exchange: "EGX", sector: "Real Estate", currency: "EGP" },
  { yahoo: "HRHO.CA", symbol: "HRHO", name: "EFG Holding", exchange: "EGX", sector: "Finance", currency: "EGP" },
  { yahoo: "IAM.CS", symbol: "IAM", name: "Itissalat Al-Maghrib", exchange: "CASA", sector: "Telecoms", currency: "MAD" },
  { yahoo: "SCOM.NR", symbol: "SCOM", name: "Safaricom PLC", exchange: "NSE", sector: "Telecoms", currency: "KES" },
  { yahoo: "EQTY.NR", symbol: "EQTY", name: "Equity Group Holdings", exchange: "NSE", sector: "Banking", currency: "KES" },
  { yahoo: "DANGCEM.LG", symbol: "DANGCEM", name: "Dangote Cement Plc", exchange: "NGX", sector: "Industrial Goods", currency: "NGN" },
  { yahoo: "GTCO.LG", symbol: "GTCO", name: "Guaranty Trust Holding", exchange: "NGX", sector: "Banking", currency: "NGN" },
  { yahoo: "ZENITHBA.LG", symbol: "ZENITHBANK", name: "Zenith Bank Plc", exchange: "NGX", sector: "Banking", currency: "NGN" },
  { yahoo: "AIRTELAFRI.LG", symbol: "AIRTELAFRI", name: "Airtel Africa Plc", exchange: "NGX", sector: "Telecoms", currency: "NGN" },
];

async function fetchLiveAfricanEquities() {
  const results = await Promise.allSettled(
    LIVE_AFRICAN_EQUITIES.map(async (eq) => {
      const res = await fetch(
        `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(eq.yahoo)}?range=1d&interval=1d`,
        {
          headers: { "User-Agent": "Mozilla/5.0" },
          next: { revalidate: 300 },
          signal: AbortSignal.timeout(6000),
        }
      );
      if (!res.ok) return null;
      const json = await res.json();
      const meta = json?.chart?.result?.[0]?.meta;
      const price = Number(meta?.regularMarketPrice);
      const prevClose = Number(meta?.chartPreviousClose ?? meta?.previousClose);
      if (!Number.isFinite(price) || price <= 0) return null;

      const change = Number.isFinite(prevClose) && prevClose > 0 ? price - prevClose : 0;
      const changePercent =
        Number.isFinite(prevClose) && prevClose > 0 ? (change / prevClose) * 100 : 0;
      const volume = Number(meta?.regularMarketVolume) || 0;
      const high = Number(meta?.regularMarketDayHigh) || price;
      const low = Number(meta?.regularMarketDayLow) || price;

      return {
        id: eq.yahoo,
        symbol: eq.symbol,
        name: eq.name,
        exchange: eq.exchange,
        exchangeName: eq.exchange,
        currency: eq.currency,
        sector: eq.sector,
        price: Number(price.toFixed(2)),
        change: Number(change.toFixed(2)),
        changePercent: Number(changePercent.toFixed(2)),
        volume,
        marketCap: 0,
        high,
        low,
      };
    })
  );

  return results
    .filter((r): r is PromiseFulfilledResult<NonNullable<Awaited<ReturnType<typeof Object>>>> =>
      r.status === "fulfilled" && r.value !== null
    )
    .map((r) => r.value);
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const exchange = searchParams.get("exchange");
  const sort = searchParams.get("sort") || "symbol";
  const order = searchParams.get("order") || "asc";
  const limit = Math.min(parseInt(searchParams.get("limit") || "50", 10), 100);
  const offset = Math.max(parseInt(searchParams.get("offset") || "0", 10), 0);

  if (!process.env.DATABASE_URL) {
    const live = await fetchLiveAfricanEquities();
    return NextResponse.json({
      data: live.slice(offset, offset + limit),
      total: live.length,
      limit,
      offset,
      source: "yahoo-finance",
    });
  }

  try {
    const where: Record<string, unknown> = { isActive: true };
    if (exchange) where.exchangeId = exchange;

    const [stocks, total] = await Promise.all([
      prisma.stock.findMany({
        where,
        include: {
          exchange: { select: { name: true, mic: true, currency: true } },
          prices: { orderBy: { timestamp: "desc" }, take: 1 },
        },
        orderBy: { [sort]: order },
        take: limit,
        skip: offset,
      }),
      prisma.stock.count({ where }),
    ]);

    if (stocks.length === 0) {
      const live = await fetchLiveAfricanEquities();
      return NextResponse.json({
        data: live.slice(offset, offset + limit),
        total: live.length,
        limit,
        offset,
        source: "yahoo-finance",
      });
    }

    const data = stocks.map((s) => {
      const latest = s.prices[0];
      return {
        id: s.id,
        symbol: s.symbol,
        name: s.name,
        exchange: s.exchange.mic,
        exchangeName: s.exchange.name,
        currency: s.exchange.currency,
        sector: s.sector,
        price: latest?.close || 0,
        change: latest ? latest.close - latest.open : 0,
        changePercent: latest && latest.open > 0 ? ((latest.close - latest.open) / latest.open) * 100 : 0,
        volume: latest?.volume || 0,
        marketCap: s.marketCap,
        high: latest?.high || 0,
        low: latest?.low || 0,
      };
    });

    return NextResponse.json({ data, total, limit, offset });
  } catch (error) {
    console.warn("Markets API fallback:", error instanceof Error ? error.message : error);
    const live = await fetchLiveAfricanEquities();
    return NextResponse.json({
      data: live.slice(offset, offset + limit),
      total: live.length,
      limit,
      offset,
      source: "yahoo-finance",
    });
  }
}
