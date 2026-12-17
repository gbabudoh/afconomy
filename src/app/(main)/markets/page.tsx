import { Metadata } from "next";
import MarketsDashboard from "@/components/markets/MarketsDashboard";

export const metadata: Metadata = {
  title: "Markets",
  description: "Live stock market data from all African stock exchanges — indices, stocks, gainers, losers, and watchlists.",
};

export default function MarketsPage() {
  return (
    <div className="w-full px-3 lg:px-5 py-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
        <div>
          <h1 className="text-lg font-bold text-ink-900 tracking-tight">African Markets</h1>
          <p className="text-xs text-ink-500">Live equity screener &amp; index data across continental exchanges</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-500 bg-white border border-surface-200 px-2.5 py-1 rounded-md self-start sm:self-auto">
          <span className="w-1.5 h-1.5 rounded-full bg-finance-up animate-pulse-live" />
          8 Exchanges Connected
        </span>
      </div>
      <MarketsDashboard />
    </div>
  );
}
