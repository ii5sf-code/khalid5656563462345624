import { api } from './api';
import { AuthResponse, User } from '../types/user';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Helper to get token for manual requests if needed
const getToken = async () => {
    if (Platform.OS !== 'web') {
        return await SecureStore.getItemAsync('token');
    }
    return localStorage.getItem('token');
};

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
        const token = await getToken();
        if (!token) throw new Error("No token");
        
        // Pass token in query param or header. api interceptor usually handles header.
        // Server endpoint: @api_router.get("/users/me") -> expects token: str query param based on current server.py
        // Wait, current server.py defines `async def read_users_me(token: str):` which means it expects a Query Parameter named token.
        // This is not standard Bearer auth but let's follow the server code I just wrote.
        const response = await api.get<User>(`/users/me?token=${token}`);
        return response.data;
    },

    async updateProfile(updates: Partial<User>): Promise<User> {
        const token = await getToken();
        if (!token) throw new Error("No token");
        
        const response = await api.put<User>(`/users/me?token=${token}`, updates);
        return response.data;
    }
};
