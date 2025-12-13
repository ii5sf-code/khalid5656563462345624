import { create } from 'zustand';
import { api } from '../../../shared/services/api';
import { useAuthStore } from '../../auth/store/authStore';

interface VoiceState {
  status: 'idle' | 'searching' | 'connected' | 'ended';
  partner: any | null;
  duration: number;
  startSearch: () => void;
  endCall: () => void;
  tick: () => void;
}

export const useVoiceStore = create<VoiceState>((set, get) => ({
  status: 'idle',
  partner: null,
  duration: 0,

  startSearch: async () => {
    set({ status: 'searching', partner: null, duration: 0 });
    
    try {
      // Get token from auth store
      const token = useAuthStore.getState().token;
      if (!token) {
        set({ status: 'idle' });
        return;
      }
      
      // Fetch recommendations (already filtered by opposite gender in backend)
      const response = await api.get(`/discover/recommendations?token=${token}`);
      const recommendations = response.data;
      
      if (recommendations && recommendations.length > 0) {
        // Pick a random user from recommendations
        const randomIndex = Math.floor(Math.random() * recommendations.length);
        const partner = recommendations[randomIndex];
        
        // Simulate connection delay
        setTimeout(() => {
          set({ status: 'connected', partner });
        }, 2000);
      } else {
        // No users found
        setTimeout(() => {
          set({ status: 'ended' });
        }, 2000);
      }
    } catch (error) {
      console.error('Error finding voice match partner:', error);
      set({ status: 'idle' });
    }
  },

  endCall: () => {
      set({ status: 'ended' });
  },

  tick: () => {
      set((state) => ({ duration: state.duration + 1 }));
  }
}));
