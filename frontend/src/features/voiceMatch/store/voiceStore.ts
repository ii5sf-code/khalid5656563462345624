import { create } from 'zustand';

interface VoiceState {
  status: 'idle' | 'searching' | 'connected' | 'ended';
  partner: any | null; // Mock User
  duration: number;
  startSearch: () => void;
  endCall: () => void;
  tick: () => void;
}

export const useVoiceStore = create<VoiceState>((set, get) => ({
  status: 'idle',
  partner: null,
  duration: 0,

  startSearch: () => {
    set({ status: 'searching', partner: null, duration: 0 });
    // Mock connecting after 3 seconds
    setTimeout(() => {
        const mockPartner = {
            id: 'mock_1',
            name: 'Layla',
            age: 24,
            country: 'UAE',
            city: 'Dubai',
            religion: 'Islam',
            sect: 'Sunni',
            avatar: null // Mock placeholder
        };
        set({ status: 'connected', partner: mockPartner });
    }, 3000);
  },

  endCall: () => {
      set({ status: 'ended' });
  },

  tick: () => {
      set((state) => ({ duration: state.duration + 1 }));
  }
}));
