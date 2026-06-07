import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UIState {
  theme: 'dark' | 'light';
  sidebarCollapsed: boolean;
  searchModalOpen: boolean;
  notificationPanelOpen: boolean;
  mobileMenuOpen: boolean;

  toggleTheme: () => void;
  toggleSidebar: () => void;
  setSearchModalOpen: (open: boolean) => void;
  setNotificationPanelOpen: (open: boolean) => void;
  setMobileMenuOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      theme: 'dark',
      sidebarCollapsed: false,
      searchModalOpen: false,
      notificationPanelOpen: false,
      mobileMenuOpen: false,

      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setSearchModalOpen: (open) => set({ searchModalOpen: open }),
      setNotificationPanelOpen: (open) => set({ notificationPanelOpen: open }),
      setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
    }),
    {
      name: 'cryptoverse-ui',
      partialize: (state) => ({
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
    }
  )
);
