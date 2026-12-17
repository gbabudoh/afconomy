// ═══════════════════════════════════════════
// Core types used across the application
// ═══════════════════════════════════════════

export interface TickerItem {
  symbol: string;
  name: string;
  exchange: string;
  price: number;
  change: number;
  changePercent: number;
  currency: string;
}

export interface CurrencyTicker {
  code: string;
  name: string;
  symbol: string;
  country: string;
  rateToUSD: number;
  change24h: number;
  flagEmoji?: string;
}

export interface BreakingNews {
  id: string;
  text: string;
  category: string;
  priority: number;
  link?: string;
}

export interface MarketSummary {
  exchange: string;
  shortName: string;
  country: string;
  indexName: string;
  indexValue: number;
  change: number;
  changePercent: number;
  isOpen: boolean;
  topGainers: TickerItem[];
  topLosers: TickerItem[];
}

export interface EconomicSnapshot {
  country: string;
  countryCode: string;
  gdp: number;
  gdpGrowth: number;
  inflation: number;
  unemployment: number;
  debtToGdp: number;
  creditRating?: string;
  population: number;
  region: string;
}

export interface TVStream {
  id: string;
  channelName: string;
  title: string;
  description?: string;
  streamUrl: string;
  isLive: boolean;
  viewerCount: number;
  thumbnailUrl?: string;
  host?: string;
  category: string;
}

export interface CommunityPreview {
  id: string;
  name: string;
  slug: string;
  description?: string;
  avatarUrl?: string;
  category: string;
  memberCount: number;
  isPublic: boolean;
}

export interface BusinessProfileCard {
  id: string;
  slug: string;
  name: string;
  title?: string;
  company?: string;
  avatarUrl?: string;
  country?: string;
  industry?: string;
  netWorth?: string;
  isVerified: boolean;
}

// API response wrapper
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// WebSocket event types
export type WSEventType =
  | "stock:update"
  | "currency:update"
  | "news:breaking"
  | "news:new"
  | "tv:live"
  | "afdec:message"
  | "ticker:batch";

export interface WSMessage {
  type: WSEventType;
  payload: unknown;
  timestamp: number;
}
