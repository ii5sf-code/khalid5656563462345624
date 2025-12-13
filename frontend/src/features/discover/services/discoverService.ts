import { api } from './api';
import { User, Preferences } from '../types/user';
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

    async getRecommendations(filters?: Partial<Preferences>): Promise<User[]> {
        const token = await getToken();
        if (!token) throw new Error("No token");
        
        let query = `?token=${token}`;
        if (filters) {
            if (filters.age_min) query += `&age_min=${filters.age_min}`;
            if (filters.age_max) query += `&age_max=${filters.age_max}`;
            
            // Living In
            if (filters.preferred_countries && filters.preferred_countries.length > 0) {
                query += `&country=${filters.preferred_countries[0]}`;
            }
            
            // Nationality
            if (filters.preferred_nationalities && filters.preferred_nationalities.length > 0) {
                query += `&nationality=${filters.preferred_nationalities[0]}`;
            }

            if (filters.preferred_religions && filters.preferred_religions.length > 0) {
                query += `&religion=${filters.preferred_religions[0]}`;
            }
            if (filters.preferred_sects && filters.preferred_sects.length > 0) {
                query += `&sect=${filters.preferred_sects[0]}`;
            }
        }
        
        const response = await api.get<User[]>(`/discover/recommendations${query}`);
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
