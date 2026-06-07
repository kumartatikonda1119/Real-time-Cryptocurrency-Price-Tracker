import { create } from 'zustand';
import api from '@/services/api';
import { useAuthStore } from './useAuthStore';

interface WatchlistState {
  watchlist: string[];
  isLoading: boolean;
  error: string | null;

  fetchWatchlist: () => Promise<void>;
  addToWatchlist: (coinId: string) => Promise<void>;
  removeFromWatchlist: (coinId: string) => Promise<void>;
  isInWatchlist: (coinId: string) => boolean;
  clearWatchlist: () => void;
}

export const useWatchlistStore = create<WatchlistState>((set, get) => ({
  watchlist: [],
  isLoading: false,
  error: null,

  fetchWatchlist: async () => {
    const isAuthenticated = useAuthStore.getState().isAuthenticated;
    if (!isAuthenticated) return;

    set({ isLoading: true, error: null });
    try {
      const { data } = await api.get('/watchlist');
      set({ watchlist: data.data || [], isLoading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to fetch watchlist', isLoading: false });
    }
  },

  addToWatchlist: async (coinId: string) => {
    const isAuthenticated = useAuthStore.getState().isAuthenticated;
    if (!isAuthenticated) {
      // Local fallback for guest
      const current = get().watchlist;
      if (!current.includes(coinId)) {
        set({ watchlist: [...current, coinId] });
      }
      return;
    }

    try {
      const { data } = await api.post('/watchlist', { coinId });
      set({ watchlist: data.data || [] });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to add to watchlist' });
    }
  },

  removeFromWatchlist: async (coinId: string) => {
    const isAuthenticated = useAuthStore.getState().isAuthenticated;
    if (!isAuthenticated) {
      // Local fallback for guest
      set({ watchlist: get().watchlist.filter((id) => id !== coinId) });
      return;
    }

    try {
      const { data } = await api.delete(`/watchlist/${coinId}`);
      set({ watchlist: data.data || [] });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to remove from watchlist' });
    }
  },

  isInWatchlist: (coinId: string) => {
    return get().watchlist.includes(coinId);
  },

  clearWatchlist: () => {
    set({ watchlist: [], error: null });
  },
}));
