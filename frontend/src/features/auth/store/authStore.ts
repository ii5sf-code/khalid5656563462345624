import { create } from 'zustand';
import { User } from '../../../shared/types/user';
import { authService } from '../../../shared/services/authService';

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (credentials: any) => Promise<void>;
  register: (data: any) => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>; // Added this
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  isAuthenticated: false,
  user: null,
  loading: false,
  error: null,

  login: async (credentials) => {
      set({ loading: true, error: null });
      try {
          const response = await authService.login(credentials);
          set({ isAuthenticated: true, user: response.user, loading: false });
      } catch (e: any) {
          set({ loading: false, error: e.response?.data?.detail || 'Login failed' });
          throw e;
      }
  },

  register: async (data) => {
      set({ loading: true, error: null });
      try {
          const response = await authService.register(data);
          set({ isAuthenticated: true, user: response.user, loading: false });
      } catch (e: any) {
           set({ loading: false, error: e.response?.data?.detail || 'Registration failed' });
           throw e;
      }
  },

  updateProfile: async (data) => {
      set({ loading: true, error: null });
      try {
          const updatedUser = await authService.updateProfile(data);
          set({ user: updatedUser, loading: false });
      } catch (e: any) {
          set({ loading: false, error: 'Failed to update profile' });
          throw e;
      }
  },

  logout: async () => {
      await authService.removeToken();
      set({ isAuthenticated: false, user: null });
  },
  
  checkAuth: async () => {
       try {
           const user = await authService.me();
           set({ isAuthenticated: true, user });
       } catch (e) {
           set({ isAuthenticated: false, user: null });
       }
  }
}));
