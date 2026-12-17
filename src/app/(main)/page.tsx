import MarketOverview from "@/components/markets/MarketOverview";
import LiveTVPreview from "@/components/tv/LiveTVPreview";
import NewsFeed from "@/components/news/NewsFeed";
import CurrencyHeatMap from "@/components/currencies/CurrencyHeatMap";
import EconomySnapshot from "@/components/economies/EconomySnapshot";
import AfDECPreview from "@/components/afdec/AfDECPreview";
import FeaturedProfiles from "@/components/profiles/FeaturedProfiles";

export default function HomePage() {
  return (
    <div className="w-full px-3 lg:px-5 py-4 space-y-3">
      {/* Primary Enterprise Bento — Markets + News + Live TV above the fold */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
        <div className="lg:col-span-5">
          <MarketOverview />
        </div>
        <div className="lg:col-span-4">
          <NewsFeed />
        </div>
        <div className="lg:col-span-3">
          <LiveTVPreview />
        </div>
      </div>

      {/* Macro & FX Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-5">
          <CurrencyHeatMap />
        </div>
        <div className="lg:col-span-7">
          <EconomySnapshot />
        </div>
      </div>

      {/* Profiles + Community */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <FeaturedProfiles />
        <AfDECPreview />
      </div>
    </div>
  );
}
