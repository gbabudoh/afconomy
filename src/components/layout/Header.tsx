"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import NotificationsMenu from "@/components/layout/NotificationsMenu";
import {
  Search,
  User,
  Menu,
  X,
  TrendingUp,
  Tv,
  Newspaper,
  DollarSign,
  Globe2,
  Users,
  Briefcase,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: TrendingUp },
  { href: "/markets", label: "Markets", icon: TrendingUp },
  { href: "/tv", label: "TV", icon: Tv },
  { href: "/news", label: "News", icon: Newspaper },
  { href: "/currencies", label: "Currencies", icon: DollarSign },
  { href: "/economies", label: "Economies", icon: Globe2 },
  { href: "/profiles", label: "Profiles", icon: Briefcase },
  { href: "/afdec", label: "AfDEC", icon: Users },
];

export default function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="bg-white border-b border-surface-200">
      <div className="w-full">
        {/* Top bar */}
        <div className="flex items-center justify-between h-12 px-3 lg:px-5">
          {/* Logo */}
          <Link href="/" className="flex items-center flex-shrink-0">
            <Image
              src="/logo.png"
              alt="Afconomy — Africa's Financial Intelligence"
              width={1614}
              height={330}
              className="h-7 w-auto object-contain"
              priority
            />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-0.5">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors",
                    isActive
                      ? "text-brand-600 bg-brand-50"
                      : "text-ink-600 hover:text-ink-900 hover:bg-surface-100"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {/* Search */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 rounded-lg text-ink-500 hover:text-ink-900 hover:bg-surface-100 transition-colors"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Notifications */}
            <NotificationsMenu />

            {/* User */}
            <Link
              href="/login"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-brand-600 text-white text-xs font-medium hover:bg-brand-700 transition-colors"
            >
              <User className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </Link>

            {/* Mobile menu */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg text-ink-500 hover:text-ink-900 hover:bg-surface-100 transition-colors"
              aria-label="Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Search bar (expanded) */}
        {searchOpen && (
          <div className="px-3 lg:px-5 pb-3 animate-slide-in">
            <div className="relative max-w-2xl mx-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
              <input
                type="text"
                placeholder="Search markets, news, companies, people..."
                className="w-full pl-10 pr-4 py-2 bg-surface-100 rounded-md border border-surface-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400/30 focus:border-brand-500 transition-all"
                autoFocus
              />
            </div>
          </div>
        )}

        {/* Mobile nav */}
        {mobileOpen && (
          <nav className="lg:hidden border-t border-surface-200 px-4 py-3 animate-slide-in">
            <div className="grid grid-cols-2 gap-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                      isActive
                        ? "text-brand-600 bg-brand-50"
                        : "text-ink-600 hover:bg-surface-100"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
            <div className="mt-3 pt-3 border-t border-surface-200">
              <Link
                href="/login"
                className="flex items-center justify-center gap-2 w-full px-4 py-2 rounded-md bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition-colors"
              >
                <User className="w-4 h-4" />
                Sign In
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
