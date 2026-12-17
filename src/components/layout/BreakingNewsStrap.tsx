"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface BreakingItem {
  id: string;
  text: string;
  category: string;
  link?: string;
}

export default function BreakingNewsStrap() {
  const [items, setItems] = useState<BreakingItem[]>([]);
  const [isVisible, setIsVisible] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    let active = true;
    const loadBreaking = async () => {
      try {
        const res = await fetch("/api/news?breaking=true&limit=10", { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        if (active && Array.isArray(json.data)) {
          setItems(
            json.data.map((a: { id: string; title: string; category: string }) => ({
              id: a.id,
              text: a.title,
              category: a.category,
              link: "/news",
            }))
          );
        }
      } catch {
        // Keep hidden if API is unreachable
      }
    };
    loadBreaking();
    const interval = setInterval(loadBreaking, 60000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  if (!isVisible || items.length === 0) return null;

  return (
    <div
      className="breaking-strap flex items-center h-8 select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Label */}
      <div className="flex-shrink-0 px-3 h-full flex items-center border-r border-brand-200/80 bg-brand-600 text-white">
        <span className="text-[10px] font-bold tracking-widest uppercase flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse-live" />
          Breaking
        </span>
      </div>

      {/* Scrolling text */}
      <div className="flex-1 overflow-hidden">
        <div
          className="breaking-text whitespace-nowrap"
          style={{ animationPlayState: isPaused ? "paused" : "running" }}
        >
          {[...items, ...items].map((item, i) => (
            <span key={`${item.id}-${i}`} className="inline-flex items-center mx-4">
              <span className="bg-white border border-brand-200 text-brand-700 text-[9px] font-bold px-1.5 py-0.5 rounded mr-2 uppercase tracking-wider">
                {item.category}
              </span>
              {item.link ? (
                <Link href={item.link} className="text-ink-800 hover:text-brand-700 hover:underline transition-colors">
                  {item.text}
                </Link>
              ) : (
                <span className="text-ink-800">{item.text}</span>
              )}
              <span className="mx-4 text-brand-400">•</span>
            </span>
          ))}
        </div>
      </div>

      {/* Close */}
      <button
        onClick={() => setIsVisible(false)}
        className="flex-shrink-0 px-2.5 h-full flex items-center border-l border-brand-200/80 text-ink-500 hover:text-ink-900 hover:bg-brand-100/70 transition-colors"
        aria-label="Dismiss breaking news"
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
