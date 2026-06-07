// ============================================
// CryptoVerse Type Definitions
// ============================================

export interface Coin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  fully_diluted_valuation: number | null;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap_change_24h: number;
  market_cap_change_percentage_24h: number;
  circulating_supply: number;
  total_supply: number | null;
  max_supply: number | null;
  ath: number;
  ath_change_percentage: number;
  ath_date: string;
  atl: number;
  atl_change_percentage: number;
  atl_date: string;
  last_updated: string;
  sparkline_in_7d?: { price: number[] };
  price_change_percentage_1h_in_currency?: number;
  price_change_percentage_7d_in_currency?: number;
}

export interface Ticker {
  symbol: string;
  price: number;
  change24h: number;
  changePercent24h: number;
  high24h: number;
  low24h: number;
  volume: number;
  quoteVolume: number;
  lastUpdate: number;
}

export interface ChartDataPoint {
  timestamp: number;
  price: number;
  volume?: number;
  marketCap?: number;
}

export interface CoinChartData {
  prices: [number, number][];
  market_caps: [number, number][];
  total_volumes: [number, number][];
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  watchlist: string[];
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface PortfolioHolding {
  id: string;
  coinId: string;
  amount: number;
  avgBuyPrice: number;
  currentPrice?: number;
  value?: number;
  pnl?: number;
  pnlPercent?: number;
}

export interface Portfolio {
  id: string;
  userId: string;
  holdings: PortfolioHolding[];
  totalValue: number;
  totalPnl: number;
}

export interface Alert {
  id: string;
  userId: string;
  coinId: string;
  coinName?: string;
  targetPrice: number;
  direction: 'above' | 'below';
  isActive: boolean;
  triggered: boolean;
  triggeredAt?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'alert' | 'system' | 'price' | 'portfolio';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface WebSocketMessage {
  type: 'ticker' | 'subscription' | 'error' | 'connected' | 'heartbeat';
  data: Ticker[] | Ticker | string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface MarketStats {
  totalMarketCap: number;
  totalVolume: number;
  btcDominance: number;
  activeCoins: number;
  marketCapChange: number;
}

export type TimeRange = '1h' | '24h' | '7d' | '30d' | '90d' | '1y';

export type SortField = 'market_cap' | 'price' | 'change_24h' | 'volume' | 'name';
export type SortDirection = 'asc' | 'desc';

export interface ThemeConfig {
  mode: 'dark' | 'light';
  primaryColor: string;
  accentColor: string;
}
