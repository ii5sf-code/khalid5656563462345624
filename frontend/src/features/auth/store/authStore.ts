import { create } from 'zustand';
import { User } from '../../../shared/types/user';
import { authService } from '../../../shared/services/authService';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Helper to get token
const getStoredToken = async (): Promise<string | null> => {
    if (Platform.OS !== 'web') {
        return await SecureStore.getItemAsync('token');
    }
    return localStorage.getItem('token');
};

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  login: (credentials: any) => Promise<void>;
  register: (data: any) => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  isAuthenticated: false,
  user: null,
  token: null,
  loading: false,
  error: null,

  login: async (credentials) => {
      set({ loading: true, error: null });
      try {
          const response = await authService.login(credentials);
          const storedToken = await getStoredToken();
          set({ 
              isAuthenticated: true, 
              user: response.user, 
              token: storedToken,
              loading: false 
          });
      } catch (e: any) {
          let msg = 'Login failed';
          if (e.response?.data?.detail) {
              const detail = e.response.data.detail;
              if (Array.isArray(detail)) {
                  msg = detail.map((err: any) => err.msg).join('\n');
              } else {
                  msg = detail;
              }
          }
          set({ loading: false, error: msg });
          throw e;
      }
  },

  register: async (data) => {
      set({ loading: true, error: null });
      try {
          const response = await authService.register(data);
          const storedToken = await getStoredToken();
          set({ 
              isAuthenticated: true, 
              user: response.user,
              token: storedToken,
              loading: false 
          });
      } catch (e: any) {
          let msg = 'Registration failed';
          if (e.response?.data?.detail) {
              const detail = e.response.data.detail;
              if (Array.isArray(detail)) {
                  msg = detail.map((err: any) => err.msg).join('\n');
              } else {
                  msg = detail;
              }
          }
          set({ loading: false, error: msg });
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
      set({ isAuthenticated: false, user: null, token: null });
  },
  
  checkAuth: async () => {
       try {
           const storedToken = await getStoredToken();
           if (!storedToken) {
               set({ isAuthenticated: false, user: null, token: null });
               return;
           }
           const user = await authService.me();
           set({ isAuthenticated: true, user, token: storedToken });
       } catch (e) {
           set({ isAuthenticated: false, user: null, token: null });
       }
  }
}));
