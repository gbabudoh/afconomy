import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getLiveAfricanEconomies } from "@/lib/economies-live";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const countryCode = searchParams.get("country");
  const indicator = searchParams.get("indicator");

  if (!process.env.DATABASE_URL) {
    const live = await getLiveAfricanEconomies();
    return NextResponse.json({ data: live.countries, summary: live.summary });
  }

  try {
    if (countryCode) {
      const country = await prisma.country.findFirst({
        where: { code: countryCode },
        include: {
          indicators: { orderBy: { year: "desc" }, take: 10 },
          reports: { orderBy: { publishedAt: "desc" }, take: 5 },
        },
      });

      if (!country) {
        return NextResponse.json({ error: "Country not found" }, { status: 404 });
      }

      return NextResponse.json({ data: country });
    }

    // All countries overview
    const countries = await prisma.country.findMany({
      include: {
        indicators: { orderBy: { year: "desc" }, take: 1 },
      },
      orderBy: { name: "asc" },
    });

    const data = countries.map((c) => {
      const latest = c.indicators[0];
      return {
        id: c.id,
        name: c.name,
        code: c.code,
        region: c.region,
        capital: c.capital,
        population: c.population,
        gdp: latest?.gdp || null,
        gdpGrowth: latest?.gdpGrowth || null,
        inflation: latest?.inflation || null,
        unemployment: latest?.unemployment || null,
        debtToGdp: latest?.debtToGdp || null,
        creditRating: latest?.creditRating || null,
        year: latest?.year || null,
      };
    });

    return NextResponse.json({ data });
  } catch (error) {
    console.warn("Economies API fallback:", error instanceof Error ? error.message : error);
    const live = await getLiveAfricanEconomies();
    return NextResponse.json({ data: live.countries, summary: live.summary });
  }
}
