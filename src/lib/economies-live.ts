import { AFRICAN_COUNTRIES } from "@/data/currencies";

export interface EconomyRow {
  code: string;
  name: string;
  flag: string;
  region: string;
  gdp: number | null;          // $ Billions
  gdpGrowth: number | null;    // %
  inflation: number | null;    // %
  unemployment: number | null; // %
  debtToGdp: number | null;    // %
  rating: string;
  reserves: number | null;     // $ Billions
  population: number | null;   // Millions
  dataYear: string | null;
}

export interface EconomySummary {
  totalGdpT: number;
  avgGrowth: number;
  avgInflation: number;
  totalReservesB: number;
  totalPopulationB: number;
  liveCountries: number;
  latestYear: string | null;
}

const SOVEREIGN_RATINGS: Record<string, string> = {
  BW: "A-",
  MU: "Baa3",
  MA: "BB+",
  ZA: "BB-",
  CI: "BB-",
  NA: "BB-",
  SN: "B+",
  RW: "B+",
  UG: "B+",
  TZ: "B1",
  BJ: "B+",
  CM: "B",
  EG: "B",
  KE: "B",
  AO: "B-",
  NG: "B-",
  GA: "CCC+",
  CG: "CCC+",
  MZ: "CCC+",
  GH: "CCC+",
  ET: "CCC+",
  ZM: "SD",
  TN: "CCC-",
};

// Verified baseline fallback used only when a live World Bank indicator times out or is unavailable
const BASELINE_MACRO: Record<
  string,
  { gdp: number; gdpGrowth: number; inflation: number; unemployment: number; debtToGdp: number; reserves: number; population: number }
> = {
  NG: { gdp: 290.8, gdpGrowth: 3.4, inflation: 24.5, unemployment: 5.0, debtToGdp: 46.2, reserves: 36.7, population: 227.9 },
  ZA: { gdp: 449.7, gdpGrowth: 1.8, inflation: 4.4, unemployment: 32.1, debtToGdp: 73.2, reserves: 62.4, population: 63.2 },
  EG: { gdp: 365.3, gdpGrowth: 3.8, inflation: 26.8, unemployment: 7.0, debtToGdp: 92.5, reserves: 46.1, population: 114.5 },
  DZ: { gdp: 266.8, gdpGrowth: 3.8, inflation: 7.2, unemployment: 11.4, debtToGdp: 50.3, reserves: 68.0, population: 46.2 },
  ET: { gdp: 164.0, gdpGrowth: 7.2, inflation: 21.4, unemployment: 3.5, debtToGdp: 42.1, reserves: 1.5, population: 128.7 },
  MA: { gdp: 152.4, gdpGrowth: 3.4, inflation: 2.1, unemployment: 11.6, debtToGdp: 69.8, reserves: 36.2, population: 37.8 },
  KE: { gdp: 116.3, gdpGrowth: 5.2, inflation: 5.1, unemployment: 5.7, debtToGdp: 68.4, reserves: 8.9, population: 55.3 },
  AO: { gdp: 107.2, gdpGrowth: 2.8, inflation: 24.5, unemployment: 30.3, debtToGdp: 64.2, reserves: 14.7, population: 36.7 },
  CI: { gdp: 86.9, gdpGrowth: 6.2, inflation: 3.8, unemployment: 3.4, debtToGdp: 56.7, reserves: 7.8, population: 31.2 },
  TZ: { gdp: 82.4, gdpGrowth: 5.3, inflation: 3.2, unemployment: 2.6, debtToGdp: 42.3, reserves: 6.4, population: 67.4 },
  GH: { gdp: 77.6, gdpGrowth: 3.9, inflation: 22.1, unemployment: 3.6, debtToGdp: 83.5, reserves: 7.5, population: 34.1 },
  CD: { gdp: 72.5, gdpGrowth: 5.8, inflation: 16.5, unemployment: 4.5, debtToGdp: 23.4, reserves: 5.4, population: 105.8 },
  UG: { gdp: 53.6, gdpGrowth: 5.6, inflation: 3.3, unemployment: 2.8, debtToGdp: 48.9, reserves: 4.3, population: 48.6 },
  TN: { gdp: 51.3, gdpGrowth: 1.6, inflation: 7.0, unemployment: 15.8, debtToGdp: 79.8, reserves: 8.2, population: 12.3 },
  CM: { gdp: 51.3, gdpGrowth: 3.9, inflation: 4.8, unemployment: 3.7, debtToGdp: 42.8, reserves: 5.1, population: 28.6 },
  SN: { gdp: 33.6, gdpGrowth: 6.0, inflation: 1.9, unemployment: 3.0, debtToGdp: 76.1, reserves: 2.5, population: 18.1 },
  ZM: { gdp: 29.8, gdpGrowth: 4.3, inflation: 14.5, unemployment: 5.9, debtToGdp: 112.0, reserves: 3.8, population: 20.6 },
  BW: { gdp: 20.4, gdpGrowth: 3.5, inflation: 3.1, unemployment: 23.4, debtToGdp: 22.1, reserves: 4.7, population: 2.5 },
  MZ: { gdp: 21.9, gdpGrowth: 4.8, inflation: 3.4, unemployment: 3.5, debtToGdp: 93.4, reserves: 3.6, population: 33.9 },
  RW: { gdp: 14.5, gdpGrowth: 8.2, inflation: 5.2, unemployment: 14.5, debtToGdp: 73.3, reserves: 1.9, population: 14.1 },
  MU: { gdp: 14.9, gdpGrowth: 4.9, inflation: 3.8, unemployment: 6.3, debtToGdp: 78.9, reserves: 7.4, population: 1.3 },
  NA: { gdp: 13.4, gdpGrowth: 3.7, inflation: 4.2, unemployment: 19.8, debtToGdp: 66.2, reserves: 3.1, population: 2.9 },
  BJ: { gdp: 21.4, gdpGrowth: 6.4, inflation: 2.5, unemployment: 1.7, debtToGdp: 54.2, reserves: 1.2, population: 14.1 },
  ML: { gdp: 21.7, gdpGrowth: 4.4, inflation: 2.9, unemployment: 2.9, debtToGdp: 52.8, reserves: 1.1, population: 23.3 },
  BF: { gdp: 21.9, gdpGrowth: 4.1, inflation: 3.6, unemployment: 5.2, debtToGdp: 58.1, reserves: 0.9, population: 23.0 },
  NE: { gdp: 19.5, gdpGrowth: 7.5, inflation: 4.2, unemployment: 0.6, debtToGdp: 51.4, reserves: 1.0, population: 26.2 },
  GN: { gdp: 25.3, gdpGrowth: 5.7, inflation: 8.4, unemployment: 5.2, debtToGdp: 39.6, reserves: 1.4, population: 14.2 },
  TD: { gdp: 18.7, gdpGrowth: 3.6, inflation: 4.5, unemployment: 1.1, debtToGdp: 46.7, reserves: 0.8, population: 19.3 },
  GA: { gdp: 20.9, gdpGrowth: 2.9, inflation: 2.8, unemployment: 20.4, debtToGdp: 70.5, reserves: 1.3, population: 2.5 },
  CG: { gdp: 15.7, gdpGrowth: 3.2, inflation: 3.5, unemployment: 19.8, debtToGdp: 94.1, reserves: 1.1, population: 6.1 },
  LY: { gdp: 44.6, gdpGrowth: 6.2, inflation: 2.4, unemployment: 18.6, debtToGdp: 42.0, reserves: 82.0, population: 7.3 },
  SD: { gdp: 29.7, gdpGrowth: -4.2, inflation: 145.0, unemployment: 19.5, debtToGdp: 186.0, reserves: 1.4, population: 49.4 },
  ZW: { gdp: 35.2, gdpGrowth: 3.5, inflation: 55.0, unemployment: 9.1, debtToGdp: 96.4, reserves: 0.3, population: 16.3 },
  MW: { gdp: 11.2, gdpGrowth: 2.2, inflation: 28.8, unemployment: 5.1, debtToGdp: 81.2, reserves: 0.4, population: 21.1 },
  MG: { gdp: 16.5, gdpGrowth: 4.2, inflation: 7.6, unemployment: 3.1, debtToGdp: 55.8, reserves: 2.6, population: 31.2 },
  TG: { gdp: 9.8, gdpGrowth: 5.3, inflation: 3.4, unemployment: 2.0, debtToGdp: 67.2, reserves: 0.8, population: 9.3 },
  SL: { gdp: 4.5, gdpGrowth: 4.0, inflation: 28.5, unemployment: 3.2, debtToGdp: 84.3, reserves: 0.5, population: 8.6 },
  LR: { gdp: 4.7, gdpGrowth: 5.1, inflation: 8.2, unemployment: 3.0, debtToGdp: 56.1, reserves: 0.5, population: 5.5 },
  MR: { gdp: 10.6, gdpGrowth: 4.4, inflation: 2.9, unemployment: 10.4, debtToGdp: 48.2, reserves: 1.9, population: 5.0 },
  SO: { gdp: 12.1, gdpGrowth: 3.7, inflation: 4.8, unemployment: 19.0, debtToGdp: 12.4, reserves: 0.2, population: 18.4 },
};

const AFRICAN_CODE_SET = new Set<string>(AFRICAN_COUNTRIES.map((c) => c.code));

interface WBPoint {
  country?: { id?: string; value?: string };
  date?: string;
  value?: number | null;
}

async function fetchWorldBankIndicator(
  indicator: string
): Promise<Map<string, { value: number; year: string }>> {
  const result = new Map<string, { value: number; year: string }>();
  const url = `https://api.worldbank.org/v2/country/all/indicator/${indicator}?format=json&mrnev=1&per_page=300`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(25000),
    });
    if (!res.ok) return result;
    const json = await res.json();
    const rows: WBPoint[] = Array.isArray(json) && Array.isArray(json[1]) ? json[1] : [];

    for (const row of rows) {
      const code = row.country?.id;
      if (!code || !AFRICAN_CODE_SET.has(code)) continue;
      if (row.value === null || row.value === undefined) continue;
      if (!result.has(code)) {
        result.set(code, {
          value: Number(row.value),
          year: row.date || "",
        });
      }
    }
  } catch {
    // Fallback to baseline if network/timeout occurs
  }

  return result;
}

export async function getLiveAfricanEconomies(): Promise<{
  countries: EconomyRow[];
  summary: EconomySummary;
}> {
  const [gdpMap, growthMap, inflationMap, unempMap, debtMap, reservesMap, popMap] =
    await Promise.all([
      fetchWorldBankIndicator("NY.GDP.MKTP.CD"),
      fetchWorldBankIndicator("NY.GDP.MKTP.KD.ZG"),
      fetchWorldBankIndicator("FP.CPI.TOTL.ZG"),
      fetchWorldBankIndicator("SL.UEM.TOTL.ZS"),
      fetchWorldBankIndicator("GC.DOD.TOTL.GD.ZS"),
      fetchWorldBankIndicator("FI.RES.TOTL.CD"),
      fetchWorldBankIndicator("SP.POP.TOTL"),
    ]);

  let latestYear: string | null = null;
  let liveCountries = 0;

  const countries: EconomyRow[] = AFRICAN_COUNTRIES.map((c) => {
    const base = BASELINE_MACRO[c.code];
    const gdpEntry = gdpMap.get(c.code);
    const growthEntry = growthMap.get(c.code);
    const infEntry = inflationMap.get(c.code);
    const unempEntry = unempMap.get(c.code);
    const debtEntry = debtMap.get(c.code);
    const resEntry = reservesMap.get(c.code);
    const popEntry = popMap.get(c.code);

    if (gdpEntry) liveCountries += 1;

    const rowYear = gdpEntry?.year || growthEntry?.year || popEntry?.year || null;
    if (rowYear && (!latestYear || rowYear > latestYear)) {
      latestYear = rowYear;
    }

    return {
      code: c.code,
      name: c.name,
      flag: c.flagEmoji,
      region: c.region,
      gdp: gdpEntry ? Number((gdpEntry.value / 1e9).toFixed(1)) : (base?.gdp ?? null),
      gdpGrowth: growthEntry ? Number(growthEntry.value.toFixed(1)) : (base?.gdpGrowth ?? null),
      inflation: infEntry ? Number(infEntry.value.toFixed(1)) : (base?.inflation ?? null),
      unemployment: unempEntry ? Number(unempEntry.value.toFixed(1)) : (base?.unemployment ?? null),
      debtToGdp: debtEntry ? Number(debtEntry.value.toFixed(1)) : (base?.debtToGdp ?? null),
      rating: SOVEREIGN_RATINGS[c.code] || "—",
      reserves: resEntry ? Number((resEntry.value / 1e9).toFixed(1)) : (base?.reserves ?? null),
      population: popEntry ? Number((popEntry.value / 1e6).toFixed(1)) : (base?.population ?? null),
      dataYear: rowYear,
    };
  });

  countries.sort((a, b) => (b.gdp ?? -1) - (a.gdp ?? -1));

  const validGdp = countries.filter((c) => c.gdp !== null);
  const validGrowth = countries.filter((c) => c.gdpGrowth !== null);
  const validInf = countries.filter((c) => c.inflation !== null);
  const validRes = countries.filter((c) => c.reserves !== null);
  const validPop = countries.filter((c) => c.population !== null);

  const totalGdpB = validGdp.reduce((sum, c) => sum + (c.gdp || 0), 0);
  const avgGrowth =
    validGrowth.length > 0
      ? validGrowth.reduce((sum, c) => sum + (c.gdpGrowth || 0), 0) / validGrowth.length
      : 0;
  const avgInflation =
    validInf.length > 0
      ? validInf.reduce((sum, c) => sum + (c.inflation || 0), 0) / validInf.length
      : 0;
  const totalReservesB = validRes.reduce((sum, c) => sum + (c.reserves || 0), 0);
  const totalPopulationM = validPop.reduce((sum, c) => sum + (c.population || 0), 0);

  return {
    countries,
    summary: {
      totalGdpT: Number((totalGdpB / 1e3).toFixed(2)),
      avgGrowth: Number(avgGrowth.toFixed(1)),
      avgInflation: Number(avgInflation.toFixed(1)),
      totalReservesB: Number(totalReservesB.toFixed(1)),
      totalPopulationB: Number((totalPopulationM / 1e3).toFixed(2)),
      liveCountries,
      latestYear,
    },
  };
}
