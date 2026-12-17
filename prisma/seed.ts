import { PrismaClient } from "@prisma/client";
import { AFRICAN_EXCHANGES } from "../src/data/exchanges";
import { AFRICAN_CURRENCIES, AFRICAN_COUNTRIES } from "../src/data/currencies";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding Afconomy database...");

  // --- Stock Exchanges ---
  console.log("📊 Seeding exchanges...");
  for (const ex of AFRICAN_EXCHANGES) {
    await prisma.stockExchange.upsert({
      where: { mic: ex.shortName },
      update: {},
      create: {
        name: ex.name,
        mic: ex.shortName,
        country: ex.country,
        currency: ex.currency,
        timezone: ex.timezone,
        tradingHours: `${ex.openTime}-${ex.closeTime}`,
        website: ex.website || "",
        isActive: true,
      },
    });
  }

  // --- Currencies ---
  console.log("💱 Seeding currencies...");
  for (const cur of AFRICAN_CURRENCIES) {
    await prisma.currency.upsert({
      where: { code: cur.code },
      update: {},
      create: {
        code: cur.code,
        name: cur.name,
        symbol: cur.symbol,
        country: cur.country,
        flagEmoji: cur.flagEmoji,
        isActive: true,
      },
    });
  }

  // --- Countries ---
  console.log("🌍 Seeding countries...");
  for (const c of AFRICAN_COUNTRIES) {
    await prisma.country.upsert({
      where: { code: c.code },
      update: {},
      create: {
        name: c.name,
        code: c.code,
        region: c.region,
        capital: c.capital,
        flagEmoji: c.flagEmoji,
        population: 0, // Will be updated by data ingestion
      },
    });
  }

  // --- Demo Stocks (NGX) ---
  console.log("📈 Seeding demo stocks...");
  const ngx = await prisma.stockExchange.findUnique({ where: { mic: "NGX" } });
  if (ngx) {
    const demoStocks = [
      { symbol: "DANGCEM", name: "Dangote Cement Plc", sector: "Industrials", marketCap: 4800000000000 },
      { symbol: "GTCO", name: "Guaranty Trust Holding Co.", sector: "Financial Services", marketCap: 980000000000 },
      { symbol: "AIRTELAFRI", name: "Airtel Africa Plc", sector: "Telecommunications", marketCap: 2100000000000 },
      { symbol: "BUACEMENT", name: "BUA Cement Plc", sector: "Industrials", marketCap: 2600000000000 },
      { symbol: "MTNN", name: "MTN Nigeria Communications", sector: "Telecommunications", marketCap: 3400000000000 },
      { symbol: "ZENITHBANK", name: "Zenith Bank Plc", sector: "Financial Services", marketCap: 650000000000 },
      { symbol: "NESTLE", name: "Nestle Nigeria Plc", sector: "Consumer Goods", marketCap: 870000000000 },
      { symbol: "SEPLAT", name: "Seplat Energy Plc", sector: "Oil & Gas", marketCap: 1200000000000 },
    ];

    for (const s of demoStocks) {
      await prisma.stock.upsert({
        where: { symbol_exchangeId: { symbol: s.symbol, exchangeId: ngx.id } },
        update: {},
        create: {
          symbol: s.symbol,
          name: s.name,
          sector: s.sector,
          marketCap: s.marketCap,
          exchangeId: ngx.id,
          isActive: true,
        },
      });
    }
  }

  // --- Demo TV Channels ---
  console.log("📺 Seeding TV channels...");
  const tvChannels = [
    { name: "Afconomy Markets Live", slug: "markets-live", description: "24/7 live coverage of African stock markets", category: "MARKETS", streamUrl: "", isLive: true },
    { name: "Afconomy Business", slug: "business", description: "Business news, interviews, and analysis", category: "BUSINESS", streamUrl: "", isLive: true },
    { name: "Afconomy Economy", slug: "economy", description: "Macroeconomic analysis and policy discussions", category: "ECONOMY", streamUrl: "", isLive: false },
  ];

  for (const ch of tvChannels) {
    await prisma.tVChannel.upsert({
      where: { slug: ch.slug },
      update: {},
      create: {
        name: ch.name,
        slug: ch.slug,
        description: ch.description,
        category: ch.category as "MARKETS" | "BUSINESS" | "ECONOMY",
        streamUrl: ch.streamUrl,
        isLive: ch.isLive,
        isActive: true,
      },
    });
  }

  // --- Demo AfDEC Communities ---
  console.log("💬 Seeding AfDEC communities...");
  const communities = [
    { name: "NGX Traders", slug: "ngx-traders", description: "Nigerian Exchange discussion", category: "MARKETS", icon: "📈", memberCount: 4280 },
    { name: "JSE Watchers", slug: "jse-watchers", description: "Johannesburg Stock Exchange analysis", category: "MARKETS", icon: "🇿🇦", memberCount: 3100 },
    { name: "Africa Crypto", slug: "africa-crypto", description: "Cryptocurrency across Africa", category: "CRYPTO", icon: "₿", memberCount: 8750 },
    { name: "Forex Africa", slug: "forex-africa", description: "Currency trading and analysis", category: "CURRENCIES", icon: "💱", memberCount: 5420 },
    { name: "Startup Funding", slug: "startup-funding", description: "African startup fundraising", category: "VENTURE_CAPITAL", icon: "🚀", memberCount: 6300 },
    { name: "Macro Africa", slug: "macro-africa", description: "Macroeconomic analysis", category: "ECONOMICS", icon: "🌍", memberCount: 2890 },
  ];

  for (const comm of communities) {
    const created = await prisma.community.upsert({
      where: { slug: comm.slug },
      update: {},
      create: {
        name: comm.name,
        slug: comm.slug,
        description: comm.description,
        category: comm.category as "MARKETS" | "CRYPTO" | "CURRENCIES" | "VENTURE_CAPITAL" | "ECONOMICS",
        icon: comm.icon,
        memberCount: comm.memberCount,
        isActive: true,
        isVerified: true,
      },
    });

    // Create default #general channel for each community
    await prisma.channel.upsert({
      where: { communityId_name: { communityId: created.id, name: "general" } },
      update: {},
      create: {
        name: "general",
        description: "General discussion",
        communityId: created.id,
      },
    });
  }

  console.log("✅ Seed complete!");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
