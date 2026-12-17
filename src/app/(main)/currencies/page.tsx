import { Metadata } from "next";
import CurrencyDashboard from "@/components/currencies/CurrencyDashboard";

export const metadata: Metadata = {
  title: "Currencies",
  description: "Live African currency exchange rates, performance metrics, and currency conversion.",
};

export default function CurrenciesPage() {
  return (
    <div className="w-full px-3 lg:px-5 py-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
        <div>
          <h1 className="text-lg font-bold text-ink-900 tracking-tight">African Currencies</h1>
          <p className="text-xs text-ink-500">
            Cross-rate FX desk, performance metrics, and instant currency conversion
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-600 bg-white border border-surface-200 px-2.5 py-1 rounded-md self-start sm:self-auto">
          <span className="w-1.5 h-1.5 rounded-full bg-finance-up animate-pulse-live" />
          30 African FX Pairs
        </span>
      </div>
      <CurrencyDashboard />
    </div>
  );
}
