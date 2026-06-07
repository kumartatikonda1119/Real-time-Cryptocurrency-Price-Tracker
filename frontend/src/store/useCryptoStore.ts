import { create } from 'zustand';
import type { Ticker } from '@/types';

interface CryptoState {
  tickers: Map<string, Ticker>;
  tickerList: Ticker[];
  selectedCoin: string | null;
  connectionStatus: 'connected' | 'connecting' | 'disconnected';
  lastUpdate: number;

  updateTicker: (ticker: Ticker) => void;
  updateTickers: (tickers: Ticker[]) => void;
  setSelectedCoin: (coinId: string | null) => void;
  setConnectionStatus: (status: 'connected' | 'connecting' | 'disconnected') => void;
}

export const useCryptoStore = create<CryptoState>((set, get) => ({
  tickers: new Map(),
  tickerList: [],
  selectedCoin: null,
  connectionStatus: 'disconnected',
  lastUpdate: 0,

  updateTicker: (ticker: Ticker) => {
    const tickers = new Map(get().tickers);
    tickers.set(ticker.symbol, ticker);
    set({ tickers, tickerList: Array.from(tickers.values()), lastUpdate: Date.now() });
  },

  updateTickers: (newTickers: Ticker[]) => {
    const tickers = new Map(get().tickers);
    newTickers.forEach((t) => tickers.set(t.symbol, t));
    set({ tickers, tickerList: Array.from(tickers.values()), lastUpdate: Date.now() });
  },

  setSelectedCoin: (coinId) => set({ selectedCoin: coinId }),
  setConnectionStatus: (status) => set({ connectionStatus: status }),
}));

// Selectors for optimized re-renders — return stable references
export const useTickerBySymbol = (symbol: string) =>
  useCryptoStore((state) => state.tickers.get(symbol));

export const useAllTickers = () =>
  useCryptoStore((state) => state.tickerList);

export const useConnectionStatus = () =>
  useCryptoStore((state) => state.connectionStatus);

export const useSelectedCoin = () =>
  useCryptoStore((state) => state.selectedCoin);
