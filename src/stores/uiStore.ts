import { create } from 'zustand';

interface UIState {
  isDrawerOpen: boolean;
  showWeightPopup: boolean;
  showTakePopup: boolean;

  toggleDrawer: () => void;
  setDrawerOpen: (open: boolean) => void;
  setWeightPopup: (show: boolean) => void;
  setTakePopup: (show: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  isDrawerOpen: false,
  showWeightPopup: false,
  showTakePopup: false,

  toggleDrawer: () => set((state) => ({ isDrawerOpen: !state.isDrawerOpen })),
  setDrawerOpen: (open) => set({ isDrawerOpen: open }),
  setWeightPopup: (show) => set({ showWeightPopup: show }),
  setTakePopup: (show) => set({ showTakePopup: show }),
}));
