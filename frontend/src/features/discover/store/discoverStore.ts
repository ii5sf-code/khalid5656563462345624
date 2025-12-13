import { create } from 'zustand';
import { User } from '../../../shared/types/user';
import { discoverService, SwipeResponse } from '../services/discoverService';

interface DiscoverState {
  recommendations: User[];
  loading: boolean;
  match: User | null; // The user you just matched with
  fetchRecommendations: () => Promise<void>;
  swipe: (userId: string, action: 'like' | 'pass') => Promise<void>;
  clearMatch: () => void;
}

export const useDiscoverStore = create<DiscoverState>((set, get) => ({
  recommendations: [],
  loading: false,
  match: null,

  fetchRecommendations: async () => {
      set({ loading: true });
      try {
          // Ensure seed is run once usually, or handled by backend. Calling here for MVP simplicity
          try { await discoverService.seedUsers(); } catch(e) {}
          
          const users = await discoverService.getRecommendations();
          set({ recommendations: users, loading: false });
      } catch (e) {
          set({ loading: false });
      }
  },

  swipe: async (userId, action) => {
      // Optimistic update: Remove user from list immediately
      const currentList = get().recommendations;
      set({ recommendations: currentList.filter(u => u.id !== userId) });

      try {
          const response = await discoverService.swipe(userId, action);
          if (response.match && response.target_user) {
              set({ match: response.target_user });
          }
      } catch (e) {
          // Could revert list if failed, but for MVP ignore
          console.error("Swipe failed", e);
      }
  },
  
  clearMatch: () => set({ match: null })
}));
