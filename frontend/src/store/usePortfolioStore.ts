import { create } from 'zustand';
import api from '@/services/api';
import { useAuthStore } from './useAuthStore';
import { useCryptoStore } from './useCryptoStore';
import { coinIdToSymbol } from '@/utils';

export interface PortfolioHolding {
  _id?: string;
  coinId: string;
  coinName: string;
  amount: number;
  avgBuyPrice: number;
}

interface PortfolioState {
  holdings: PortfolioHolding[];
  isLoading: boolean;
  error: string | null;

  fetchPortfolio: () => Promise<void>;
  addHolding: (coinId: string, coinName: string, amount: number, avgBuyPrice: number) => Promise<void>;
  updateHolding: (coinId: string, amount: number, avgBuyPrice: number) => Promise<void>;
  removeHolding: (coinId: string) => Promise<void>;
  clearPortfolio: () => void;
}

export const usePortfolioStore = create<PortfolioState>((set, get) => ({
  holdings: [],
  isLoading: false,
  error: null,

  fetchPortfolio: async () => {
    const isAuthenticated = useAuthStore.getState().isAuthenticated;
    if (!isAuthenticated) return;

    set({ isLoading: true, error: null });
    try {
      const { data } = await api.get('/portfolio');
      set({ holdings: data.data?.holdings || [], isLoading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to fetch portfolio', isLoading: false });
    }
  },

  addHolding: async (coinId, coinName, amount, avgBuyPrice) => {
    const isAuthenticated = useAuthStore.getState().isAuthenticated;
    if (!isAuthenticated) return;

    try {
      const { data } = await api.post('/portfolio', { coinId, coinName, amount, avgBuyPrice });
      set({ holdings: data.data?.holdings || [] });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to add holding' });
    }
  },

  updateHolding: async (coinId, amount, avgBuyPrice) => {
    const isAuthenticated = useAuthStore.getState().isAuthenticated;
    if (!isAuthenticated) return;

    try {
      const { data } = await api.put(`/portfolio/${coinId}`, { amount, avgBuyPrice });
      set({ holdings: data.data?.holdings || [] });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to update holding' });
    }
  },

  removeHolding: async (coinId) => {
    const isAuthenticated = useAuthStore.getState().isAuthenticated;
    if (!isAuthenticated) return;

    try {
      const { data } = await api.delete(`/portfolio/${coinId}`);
      set({ holdings: data.data?.holdings || [] });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to remove holding' });
    }
  },

  clearPortfolio: () => {
    set({ holdings: [], error: null });
  },
}));

// Helper selector to compute real-time values by merging store holdings with live tickers from useCryptoStore
export const useRealTimePortfolio = () => {
  const holdings = usePortfolioStore((s) => s.holdings);
  const tickers = useCryptoStore((s) => s.tickers);

  let totalValue = 0;
  let totalCost = 0;

  const detailedHoldings = holdings.map((holding) => {
    const wsSymbol = coinIdToSymbol(holding.coinId);
    const ticker = tickers.get(wsSymbol);
    const currentPrice = ticker ? ticker.price : holding.avgBuyPrice; // Fallback to buy price if no live ticker
    const value = holding.amount * currentPrice;
    const cost = holding.amount * holding.avgBuyPrice;
    const pnl = value - cost;
    const pnlPercent = cost > 0 ? (pnl / cost) * 100 : 0;

    totalValue += value;
    totalCost += cost;

    return {
      ...holding,
      currentPrice,
      value,
      pnl,
      pnlPercent,
    };
  });

  const totalPnl = totalValue - totalCost;
  const totalPnlPercent = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0;

  return {
    holdings: detailedHoldings,
    totalValue,
    totalCost,
    totalPnl,
    totalPnlPercent,
  };
};
