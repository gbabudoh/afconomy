import TickerBar from "@/components/layout/TickerBar";
import BreakingNewsStrap from "@/components/layout/BreakingNewsStrap";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="sticky top-0 z-50 w-full">
        <TickerBar />
        <BreakingNewsStrap />
        <Header />
      </div>
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
