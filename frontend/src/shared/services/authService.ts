import { api } from './api';
import { AuthResponse, User } from '../types/user';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export const authService = {
    async register(userData: any): Promise<AuthResponse> {
        const response = await api.post<AuthResponse>('/auth/register', userData);
        await authService.saveToken(response.data.access_token);
        return response.data;
    },

    async login(userData: any): Promise<AuthResponse> {
        const response = await api.post<AuthResponse>('/auth/login', userData);
        await authService.saveToken(response.data.access_token);
        return response.data;
    },

    async saveToken(token: string) {
        if (Platform.OS !== 'web') {
            await SecureStore.setItemAsync('token', token);
        } else {
            localStorage.setItem('token', token);
        }
    },

    async removeToken() {
        if (Platform.OS !== 'web') {
            await SecureStore.deleteItemAsync('token');
        } else {
            localStorage.removeItem('token');
        }
    },
    
    async me(): Promise<User> {
        // Need to pass token manually or rely on interceptor
        // Usually token is in interceptor, but interceptor async load might be tricky on first load
        // For now relying on interceptor
        const response = await api.get<User>('/users/me');
        return response.data;
    }
};
