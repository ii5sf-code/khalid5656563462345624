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
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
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
