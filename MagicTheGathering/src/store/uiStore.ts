import { create } from 'zustand';
import { CardInstance, Zone } from '../types';

interface UIStore {
  selectedCard: string | null;
  targetingMode: boolean;
  validTargets: string[];
  zoomCard: CardInstance | null;
  showZone: { zone: Zone; playerId: string } | null;
  menuOpen: boolean;
  settingsOpen: boolean;
  
  selectCard: (cardId: string | null) => void;
  enterTargetingMode: (validTargets: string[]) => void;
  exitTargetingMode: () => void;
  setZoomCard: (card: CardInstance | null) => void;
  showZoneModal: (zone: Zone, playerId: string) => void;
  hideZoneModal: () => void;
  toggleMenu: () => void;
  toggleSettings: () => void;
}

export const useUIStore = create<UIStore>((set) => ({
  selectedCard: null,
  targetingMode: false,
  validTargets: [],
  zoomCard: null,
  showZone: null,
  menuOpen: false,
  settingsOpen: false,
  
  selectCard: (cardId) => set({ selectedCard: cardId }),
  
  enterTargetingMode: (validTargets) => set({
    targetingMode: true,
    validTargets,
  }),
  
  exitTargetingMode: () => set({
    targetingMode: false,
    validTargets: [],
  }),
  
  setZoomCard: (card) => set({ zoomCard: card }),
  
  showZoneModal: (zone, playerId) => set({ showZone: { zone, playerId } }),
  
  hideZoneModal: () => set({ showZone: null }),
  
  toggleMenu: () => set((state) => ({ menuOpen: !state.menuOpen })),
  
  toggleSettings: () => set((state) => ({ settingsOpen: !state.settingsOpen })),
}));
