import { Metadata } from "next";
import { getLiveAfricanEconomies } from "@/lib/economies-live";
import EconomiesDashboard from "@/components/economies/EconomiesDashboard";

export const metadata: Metadata = {
  title: "Economies",
  description: "Live economic growth, inflation, debt, reserves, and indicators for all 54 African countries.",
};

export default async function EconomiesPage() {
  const { countries, summary } = await getLiveAfricanEconomies();

  return (
    <div className="w-full px-3 lg:px-5 py-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
        <div>
          <h1 className="text-lg font-bold text-ink-900 tracking-tight">African Economies</h1>
          <p className="text-xs text-ink-500">
            Live World Bank macro indicators, inflation, debt ratios, and sovereign ratings across all {countries.length} African nations
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-600 bg-white border border-surface-200 px-2.5 py-1 rounded-md self-start sm:self-auto">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              summary.liveCountries > 0 ? "bg-finance-up animate-pulse-live" : "bg-ink-300"
            }`}
          />
          {summary.liveCountries > 0
            ? `World Bank Live (${summary.liveCountries}/${countries.length}${summary.latestYear ? ` · ${summary.latestYear}` : ""})`
            : `${countries.length} African Countries`}
        </span>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
        <div className="card px-4 py-3">
          <p className="text-[10px] font-semibold text-ink-400 uppercase tracking-wider">Continental GDP</p>
          <p className="text-lg font-bold font-tabular text-ink-900 mt-1">
            {summary.totalGdpT > 0 ? `$${summary.totalGdpT}T` : "—"}
          </p>
          <p className="text-[11px] text-finance-up font-medium mt-0.5">
            {summary.avgGrowth !== 0 ? `${summary.avgGrowth > 0 ? "+" : ""}${summary.avgGrowth}% avg growth` : "World Bank NY.GDP.MKTP"}
          </p>
        </div>
        <div className="card px-4 py-3">
          <p className="text-[10px] font-semibold text-ink-400 uppercase tracking-wider">Avg Inflation (CPI)</p>
          <p className="text-lg font-bold font-tabular text-ink-900 mt-1">
            {summary.avgInflation > 0 ? `${summary.avgInflation}%` : "—"}
          </p>
          <p className="text-[11px] text-ink-500 font-medium mt-0.5">Continental mean CPI</p>
        </div>
        <div className="card px-4 py-3">
          <p className="text-[10px] font-semibold text-ink-400 uppercase tracking-wider">Total FX Reserves</p>
          <p className="text-lg font-bold font-tabular text-ink-900 mt-1">
            {summary.totalReservesB > 0 ? `$${summary.totalReservesB.toLocaleString("en-US")}B` : "—"}
          </p>
          <p className="text-[11px] text-ink-500 font-medium mt-0.5">Reported central bank reserves</p>
        </div>
        <div className="card px-4 py-3">
          <p className="text-[10px] font-semibold text-ink-400 uppercase tracking-wider">Total Population</p>
          <p className="text-lg font-bold font-tabular text-ink-900 mt-1">
            {summary.totalPopulationB > 0 ? `${summary.totalPopulationB}B` : "—"}
          </p>
          <p className="text-[11px] text-ink-500 font-medium mt-0.5">{countries.length} African nations</p>
        </div>
      </div>

      <EconomiesDashboard economies={countries} />
    </div>
  );
}
