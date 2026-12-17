import { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Users, Hash, Pin, Send, Smile, Paperclip, Bell, Settings, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ communityId: string }> }): Promise<Metadata> {
  const { communityId } = await params;
  return { title: `${communityId.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())} — AfDEC` };
}

const DEMO_CHANNELS = [
  { id: "general", name: "General", unread: 3 },
  { id: "market-analysis", name: "Market Analysis", unread: 0 },
  { id: "trading-signals", name: "Trading Signals", unread: 7 },
  { id: "news-discussion", name: "News Discussion", unread: 1 },
  { id: "introductions", name: "Introductions", unread: 0 },
];

const DEMO_MESSAGES = [
  { id: 1, user: "Adeola M.", initials: "AM", time: "10:42 AM", content: "Dangote Cement just crossed ₦340, been holding since ₦285. Anyone else riding this?", reactions: [{ emoji: "🚀", count: 4 }, { emoji: "📈", count: 2 }] },
  { id: 2, user: "Thabo K.", initials: "TK", time: "10:45 AM", content: "Nice trade! I'm watching BUA Cement too — relative value play if you believe in the sector. Spread has widened to about 15%.", reactions: [] },
  { id: 3, user: "Fatima Z.", initials: "FZ", time: "10:48 AM", content: "CBN just released new FX circular — looks like they're tightening the I&E window. Could impact listed banks' FX income lines.", reactions: [{ emoji: "👀", count: 6 }] },
  { id: 4, user: "Samuel O.", initials: "SO", time: "10:52 AM", content: "Anyone got the GTCO Q3 numbers? I saw the filing but can't access the full report yet.", reactions: [] },
  { id: 5, user: "Amara D.", initials: "AD", time: "10:55 AM", content: "PBT up 42% YoY, driven by FX revaluation gains. Net interest margin expanded to 8.2%. Impressive given the rate environment.", reactions: [{ emoji: "🔥", count: 3 }, { emoji: "💡", count: 1 }] },
  { id: 6, user: "Kwame A.", initials: "KA", time: "11:01 AM", content: "Market breadth looking thin today though — only 15 advancers vs 22 decliners. Volume concentrated in top 5 names.", reactions: [] },
  { id: 7, user: "Zara N.", initials: "ZN", time: "11:05 AM", content: "For those tracking AfCFTA impact — intra-African trade volumes up 18% QoQ. Cement and consumer goods leading the way.", reactions: [{ emoji: "🌍", count: 5 }, { emoji: "📊", count: 2 }] },
];

const DEMO_MEMBERS_ONLINE = [
  { name: "Adeola M.", initials: "AM", role: "Moderator" },
  { name: "Thabo K.", initials: "TK", role: null },
  { name: "Fatima Z.", initials: "FZ", role: null },
  { name: "Kwame A.", initials: "KA", role: null },
  { name: "Zara N.", initials: "ZN", role: "Contributor" },
];

export default async function CommunityPage({ params }: { params: Promise<{ communityId: string }> }) {
  const { communityId } = await params;

  return (
    <div className="max-w-[1440px] mx-auto h-[calc(100vh-180px)]">
      <div className="flex h-full border border-surface-200 rounded-xl overflow-hidden bg-white">
        {/* Sidebar — channels */}
        <div className="w-56 border-r border-surface-200 flex-shrink-0 hidden md:flex flex-col">
          <div className="p-3 border-b border-surface-200">
            <Link href="/afdec" className="inline-flex items-center gap-1 text-[10px] text-ink-500 hover:text-brand-600 mb-2">
              <ArrowLeft className="w-3 h-3" /> Communities
            </Link>
            <h2 className="text-sm font-bold text-ink-900">📈 NGX Traders</h2>
            <p className="text-[10px] text-ink-400 mt-0.5">4,280 members</p>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            <p className="text-[9px] font-bold text-ink-400 uppercase tracking-wider px-2 mb-1.5">Channels</p>
            {DEMO_CHANNELS.map((ch) => (
              <button key={ch.id} className={cn(
                "w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-left transition-colors",
                ch.id === "general" ? "bg-brand-50 text-brand-700" : "text-ink-600 hover:bg-surface-50"
              )}>
                <Hash className="w-3 h-3 flex-shrink-0" />
                <span className="text-xs font-medium flex-1 truncate">{ch.name}</span>
                {ch.unread > 0 && (
                  <span className="text-[9px] font-bold text-white bg-brand-600 px-1.5 py-0.5 rounded-full min-w-[16px] text-center">
                    {ch.unread}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Main chat */}
        <div className="flex-1 flex flex-col">
          {/* Channel header */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-surface-200">
            <div className="flex items-center gap-2">
              <Link href="/afdec" className="md:hidden mr-1"><ArrowLeft className="w-4 h-4 text-ink-500" /></Link>
              <Hash className="w-3.5 h-3.5 text-ink-400" />
              <span className="text-sm font-semibold text-ink-900">General</span>
              <span className="text-[10px] text-ink-400">Nigerian Exchange discussion</span>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-1.5 rounded-lg hover:bg-surface-50"><Search className="w-3.5 h-3.5 text-ink-400" /></button>
              <button className="p-1.5 rounded-lg hover:bg-surface-50"><Bell className="w-3.5 h-3.5 text-ink-400" /></button>
              <button className="p-1.5 rounded-lg hover:bg-surface-50"><Users className="w-3.5 h-3.5 text-ink-400" /></button>
            </div>
          </div>

          {/* Pinned */}
          <div className="px-4 py-2 bg-finance-gold/5 border-b border-finance-gold/20 flex items-center gap-2">
            <Pin className="w-3 h-3 text-finance-gold flex-shrink-0" />
            <p className="text-[10px] text-ink-600 truncate">
              <span className="font-semibold">Pinned:</span> Community rules — no personal financial advice, cite your sources, be respectful.
            </p>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {DEMO_MESSAGES.map((msg) => (
              <div key={msg.id} className="flex gap-3 group">
                <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 text-[10px] font-bold flex-shrink-0">
                  {msg.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs font-semibold text-ink-900">{msg.user}</span>
                    <span className="text-[10px] text-ink-400">{msg.time}</span>
                  </div>
                  <p className="text-xs text-ink-700 mt-0.5 leading-relaxed">{msg.content}</p>
                  {msg.reactions.length > 0 && (
                    <div className="flex gap-1 mt-1.5">
                      {msg.reactions.map((r, i) => (
                        <span key={i} className="text-[10px] bg-surface-100 hover:bg-surface-200 px-1.5 py-0.5 rounded-full cursor-pointer transition-colors">
                          {r.emoji} {r.count}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Input */}
          <div className="p-3 border-t border-surface-200">
            <div className="flex items-center gap-2 bg-surface-50 rounded-xl px-3 py-2 border border-surface-200 focus-within:ring-2 focus-within:ring-brand-500/20 focus-within:border-brand-500">
              <button className="p-1 rounded hover:bg-surface-200"><Paperclip className="w-3.5 h-3.5 text-ink-400" /></button>
              <input
                type="text"
                placeholder="Message #general..."
                className="flex-1 bg-transparent text-xs focus:outline-none text-ink-700 placeholder:text-ink-300"
              />
              <button className="p-1 rounded hover:bg-surface-200"><Smile className="w-3.5 h-3.5 text-ink-400" /></button>
              <button className="p-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 transition-colors"><Send className="w-3 h-3 text-white" /></button>
            </div>
          </div>
        </div>

        {/* Members sidebar */}
        <div className="w-48 border-l border-surface-200 flex-shrink-0 hidden lg:flex flex-col">
          <div className="p-3 border-b border-surface-200">
            <p className="text-[10px] font-bold text-ink-400 uppercase tracking-wider">Online — {DEMO_MEMBERS_ONLINE.length}</p>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {DEMO_MEMBERS_ONLINE.map((m) => (
              <div key={m.name} className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-surface-50 cursor-pointer">
                <div className="relative">
                  <div className="w-6 h-6 rounded-full bg-surface-200 flex items-center justify-center text-ink-500 text-[8px] font-bold">
                    {m.initials}
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-finance-up border-2 border-white" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-medium text-ink-900 truncate">{m.name}</p>
                  {m.role && <p className="text-[8px] text-brand-600">{m.role}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
