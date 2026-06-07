import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import type { Coin, CoinChartData, MarketStats, TimeRange } from '@/types';

const COINGECKO_BASE = 'https://api.coingecko.com/api/v3';

const cgApi = axios.create({
  baseURL: COINGECKO_BASE,
  timeout: 15000,
});

const TIME_RANGE_DAYS: Record<TimeRange, number> = {
  '1h': 1,
  '24h': 1,
  '7d': 7,
  '30d': 30,
  '90d': 90,
  '1y': 365,
};

// ─── Market Data (List of coins) ────────────────────────
export const useCoins = (page = 1, perPage = 50) => {
  return useQuery<Coin[]>({
    queryKey: ['coins', page, perPage],
    queryFn: async () => {
      const { data } = await cgApi.get('/coins/markets', {
        params: {
          vs_currency: 'usd',
          order: 'market_cap_desc',
          per_page: perPage,
          page,
          sparkline: true,
          price_change_percentage: '1h,24h,7d',
        },
      });
      return data;
    },
    staleTime: 60_000,
    refetchInterval: 60_000,
  });
};

// ─── Single Coin Detail ─────────────────────────────────
export const useCoinDetail = (coinId: string) => {
  return useQuery<Coin>({
    queryKey: ['coinDetail', coinId],
    queryFn: async () => {
      const { data } = await cgApi.get(`/coins/markets`, {
        params: {
          vs_currency: 'usd',
          ids: coinId,
          sparkline: true,
          price_change_percentage: '1h,24h,7d',
        },
      });
      return data[0];
    },
    enabled: !!coinId,
    staleTime: 30_000,
  });
};

// ─── Chart Data ─────────────────────────────────────────
export const useCoinChart = (coinId: string, timeRange: TimeRange) => {
  return useQuery<CoinChartData>({
    queryKey: ['coinChart', coinId, timeRange],
    queryFn: async () => {
      const { data } = await cgApi.get(`/coins/${coinId}/market_chart`, {
        params: {
          vs_currency: 'usd',
          days: TIME_RANGE_DAYS[timeRange],
        },
      });
      return data;
    },
    enabled: !!coinId,
    staleTime: 5 * 60_000,
  });
};

// ─── Global Market Stats ────────────────────────────────
export const useMarketStats = () => {
  return useQuery<MarketStats>({
    queryKey: ['marketStats'],
    queryFn: async () => {
      const { data } = await cgApi.get('/global');
      const g = data.data;
      return {
        totalMarketCap: g.total_market_cap?.usd || 0,
        totalVolume: g.total_volume?.usd || 0,
        btcDominance: g.market_cap_percentage?.btc || 0,
        activeCoins: g.active_cryptocurrencies || 0,
        marketCapChange: g.market_cap_change_percentage_24h_usd || 0,
      };
    },
    staleTime: 2 * 60_000,
    refetchInterval: 2 * 60_000,
  });
};

// ─── Trending Coins ─────────────────────────────────────
export const useTrending = () => {
  return useQuery({
    queryKey: ['trending'],
    queryFn: async () => {
      const { data } = await cgApi.get('/search/trending');
      return data.coins;
    },
    staleTime: 5 * 60_000,
  });
};
