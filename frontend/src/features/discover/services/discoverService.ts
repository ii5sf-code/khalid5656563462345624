import { api } from './api';
import { User } from '../types/user';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const getToken = async () => {
    if (Platform.OS !== 'web') {
        return await SecureStore.getItemAsync('token');
    }
    return localStorage.getItem('token');
};

export interface SwipeResponse {
    match: boolean;
    target_user?: User;
}

export const discoverService = {
    async seedUsers() {
         await api.post('/seed');
    },

    async getRecommendations(): Promise<User[]> {
        const token = await getToken();
        if (!token) throw new Error("No token");
        
        const response = await api.get<User[]>(`/discover/recommendations?token=${token}`);
        return response.data;
    },

    async swipe(targetUserId: string, action: 'like' | 'pass'): Promise<SwipeResponse> {
        const token = await getToken();
        if (!token) throw new Error("No token");
        
        const response = await api.post<SwipeResponse>(`/discover/swipe?token=${token}`, {
            target_user_id: targetUserId,
            action
        });
        return response.data;
    }
};
