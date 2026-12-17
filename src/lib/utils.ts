import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number, currency = "USD", locale = "en-US"): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatNumber(value: number, decimals = 2): string {
  if (Math.abs(value) >= 1e12) return (value / 1e12).toFixed(decimals) + "T";
  if (Math.abs(value) >= 1e9) return (value / 1e9).toFixed(decimals) + "B";
  if (Math.abs(value) >= 1e6) return (value / 1e6).toFixed(decimals) + "M";
  if (Math.abs(value) >= 1e3) return (value / 1e3).toFixed(decimals) + "K";
  return value.toFixed(decimals);
}

export function formatPercent(value: number): string {
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

export function formatDate(date: Date | string, style: "short" | "long" | "relative" = "short"): string {
  const d = new Date(date);
  if (style === "relative") {
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }
  if (style === "long") {
    return d.toLocaleDateString("en-US", {
      year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit",
    });
  }
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getChangeColor(value: number): string {
  if (value > 0) return "text-finance-up";
  if (value < 0) return "text-finance-down";
  return "text-finance-neutral";
}

export function getChangeBg(value: number): string {
  if (value > 0) return "bg-emerald-50 text-emerald-700";
  if (value < 0) return "bg-red-50 text-red-700";
  return "bg-gray-50 text-gray-600";
}
