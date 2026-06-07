import { create } from 'zustand';
import api from '@/services/api';
import { useAuthStore } from './useAuthStore';
import type { Alert } from '@/types';

interface AlertsState {
  alerts: Alert[];
  isLoading: boolean;
  error: string | null;

  fetchAlerts: () => Promise<void>;
  createAlert: (coinId: string, coinName: string, targetPrice: number, direction: 'above' | 'below') => Promise<void>;
  toggleAlert: (id: string, isActive: boolean) => Promise<void>;
  deleteAlert: (id: string) => Promise<void>;
  clearAlerts: () => void;
}

export const useAlertsStore = create<AlertsState>((set, get) => ({
  alerts: [],
  isLoading: false,
  error: null,

  fetchAlerts: async () => {
    const isAuthenticated = useAuthStore.getState().isAuthenticated;
    if (!isAuthenticated) return;

    set({ isLoading: true, error: null });
    try {
      const { data } = await api.get('/alerts');
      set({ alerts: data.data || [], isLoading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to fetch alerts', isLoading: false });
    }
  },

  createAlert: async (coinId, coinName, targetPrice, direction) => {
    const isAuthenticated = useAuthStore.getState().isAuthenticated;
    if (!isAuthenticated) return;

    try {
      const { data } = await api.post('/alerts', { coinId, coinName, targetPrice, direction });
      const newAlert = data.data;
      set({ alerts: [newAlert, ...get().alerts] });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to create alert' });
    }
  },

  toggleAlert: async (id, isActive) => {
    const isAuthenticated = useAuthStore.getState().isAuthenticated;
    if (!isAuthenticated) return;

    try {
      const { data } = await api.put(`/alerts/${id}`, { isActive });
      const updatedAlert = data.data;
      set({
        alerts: get().alerts.map((alert) => (alert.id === id || (alert as any)._id === id ? updatedAlert : alert)),
      });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to update alert' });
    }
  },

  deleteAlert: async (id) => {
    const isAuthenticated = useAuthStore.getState().isAuthenticated;
    if (!isAuthenticated) return;

    try {
      await api.delete(`/alerts/${id}`);
      set({
        alerts: get().alerts.filter((alert) => alert.id !== id && (alert as any)._id !== id),
      });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to delete alert' });
    }
  },

  clearAlerts: () => {
    set({ alerts: [], error: null });
  },
}));
