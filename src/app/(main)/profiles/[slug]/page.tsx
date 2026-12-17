import { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Verified, Globe, MapPin, Briefcase, TrendingUp, Calendar, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

// TODO: fetch from DB via slug param
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) };
}

const DEMO_DEALS = [
  { title: "Dangote Refinery Phase 2 Expansion", type: "Expansion", value: "$2.8B", status: "Active", date: "2026-09" },
  { title: "Pan-African Cement Acquisition", type: "M&A", value: "$1.4B", status: "Completed", date: "2026-06" },
  { title: "Lagos Free Zone Development", type: "JV", value: "$890M", status: "Active", date: "2026-03" },
  { title: "Fertilizer Plant — Morocco", type: "Greenfield", value: "$650M", status: "Planned", date: "2025-12" },
];

const DEMO_TIMELINE = [
  { year: "2026", event: "Dangote Refinery reaches full capacity — 650,000 bpd" },
  { year: "2024", event: "Dangote Refinery begins operations" },
  { year: "2020", event: "Listed as Africa's richest person for the 10th consecutive year" },
  { year: "2017", event: "Commenced construction of Dangote Refinery" },
  { year: "1981", event: "Founded Dangote Group as a trading firm" },
];

export default async function ProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  return (
    <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-6">
      <Link href="/profiles" className="inline-flex items-center gap-1 text-xs text-ink-500 hover:text-brand-600 mb-4">
        <ArrowLeft className="w-3.5 h-3.5" /> All Profiles
      </Link>

      {/* Header */}
      <div className="card p-6 mb-6">
        <div className="flex flex-col sm:flex-row gap-5">
          <div className="w-20 h-20 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-2xl flex-shrink-0">
            AD
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-xl font-bold text-ink-900">Aliko Dangote</h1>
              <Verified className="w-4 h-4 text-brand-500" />
            </div>
            <p className="text-sm text-ink-500 mb-3">Chairman & CEO, Dangote Group</p>
            <div className="flex flex-wrap gap-3 text-xs text-ink-500">
              <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> Lagos, Nigeria 🇳🇬</span>
              <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" /> Industrials</span>
              <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3 text-finance-up" /> $13.5B net worth</span>
              <span className="flex items-center gap-1"><Globe className="w-3 h-3" /> dangote.com</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Bio */}
          <div className="card p-5">
            <h2 className="text-sm font-bold text-ink-900 mb-3">About</h2>
            <p className="text-xs text-ink-600 leading-relaxed">
              Aliko Dangote is a Nigerian billionaire industrialist and the founder of the Dangote Group, one of Africa&apos;s largest
              conglomerates. The group operates across cement, sugar, salt, flour, and oil refining. His landmark project, the
              Dangote Refinery, is the world&apos;s largest single-train petroleum refinery with a capacity of 650,000 barrels per day.
              He has been consistently ranked as Africa&apos;s richest person.
            </p>
          </div>

          {/* Deals */}
          <div className="card p-5">
            <h2 className="text-sm font-bold text-ink-900 mb-3">Recent Deals</h2>
            <div className="space-y-3">
              {DEMO_DEALS.map((d, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-surface-50 hover:bg-surface-100 transition-colors">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ink-900 truncate">{d.title}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] text-ink-400">{d.type}</span>
                      <span className="text-[10px] text-ink-300">·</span>
                      <span className="text-[10px] text-ink-400">{d.date}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0 ml-3">
                    <span className="text-xs font-semibold text-ink-900 font-tabular">{d.value}</span>
                    <span className={cn(
                      "text-[9px] font-semibold px-2 py-0.5 rounded-full",
                      d.status === "Active" ? "bg-finance-up/10 text-finance-up" :
                      d.status === "Completed" ? "bg-brand-100 text-brand-700" :
                      "bg-surface-200 text-ink-500"
                    )}>
                      {d.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Timeline */}
          <div className="card p-5">
            <h2 className="text-sm font-bold text-ink-900 mb-3">Career Timeline</h2>
            <div className="space-y-3">
              {DEMO_TIMELINE.map((t, i) => (
                <div key={i} className="flex gap-3">
                  <span className="text-[10px] font-mono font-semibold text-ink-400 w-10 flex-shrink-0 pt-0.5">{t.year}</span>
                  <div className="flex-1 pb-3 border-b border-surface-100 last:border-0">
                    <p className="text-xs text-ink-600">{t.event}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="card p-5">
            <h3 className="text-xs font-bold text-ink-900 mb-3">Key Metrics</h3>
            <div className="space-y-3">
              {[
                ["Net Worth", "$13.5B"],
                ["Active Deals", "3"],
                ["Total Deal Value", "$5.74B"],
                ["Employees", "30,000+"],
                ["Countries", "14"],
                ["Founded", "1981"],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-[10px] text-ink-500">{label}</span>
                  <span className="text-xs font-semibold text-ink-900">{value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-5">
            <h3 className="text-xs font-bold text-ink-900 mb-3">Sectors</h3>
            <div className="flex flex-wrap gap-1.5">
              {["Cement", "Oil & Gas", "Sugar", "Salt", "Flour", "Real Estate", "Fertilizers"].map((s) => (
                <span key={s} className="text-[10px] font-medium text-ink-600 bg-surface-100 px-2 py-1 rounded-full">{s}</span>
              ))}
            </div>
          </div>

          <div className="card p-5">
            <h3 className="text-xs font-bold text-ink-900 mb-3">Related Profiles</h3>
            <div className="space-y-2">
              {[
                { name: "Abdulsamad Rabiu", title: "BUA Group", slug: "abdulsamad-rabiu" },
                { name: "Mike Adenuga", title: "Globacom", slug: "mike-adenuga" },
              ].map((r) => (
                <Link key={r.slug} href={`/profiles/${r.slug}`} className="flex items-center gap-2 p-2 rounded-lg hover:bg-surface-50 transition-colors">
                  <div className="w-7 h-7 rounded-full bg-surface-200 flex items-center justify-center text-ink-500 text-[10px] font-bold">
                    {r.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-ink-900">{r.name}</p>
                    <p className="text-[10px] text-ink-400">{r.title}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
