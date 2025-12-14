import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, SafeAreaView, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../../shared/services/api';
import { theme } from '../../../shared/theme/theme';
import { router } from 'expo-router';
import { useAuthStore } from '../../auth/store/authStore';
import { COUNTRIES } from '../../../shared/types/user';
import { useFocusEffect } from '@react-navigation/native';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export const ChatListScreen = ({ type }: { type: 'matches' | 'chats' }) => {
    const { token, checkAuth, user } = useAuthStore();
    const [matches, setMatches] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [localToken, setLocalToken] = useState<string | null>(null);

    // Get token from storage directly
    useEffect(() => {
        const getToken = async () => {
            let storedToken = null;
            if (Platform.OS !== 'web') {
                storedToken = await SecureStore.getItemAsync('token');
            } else {
                storedToken = localStorage.getItem('token');
            }
            console.log('ChatListScreen - stored token:', storedToken ? 'exists' : 'missing');
            setLocalToken(storedToken);
            if (storedToken) {
                fetchMatchesWithToken(storedToken);
            } else {
                setLoading(false);
            }
        };
        getToken();
    }, []);

    // Also fetch on focus
    useFocusEffect(
        useCallback(() => {
            const getTokenAndFetch = async () => {
                let storedToken = null;
                if (Platform.OS !== 'web') {
                    storedToken = await SecureStore.getItemAsync('token');
                } else {
                    storedToken = localStorage.getItem('token');
                }
                if (storedToken) {
                    setLocalToken(storedToken);
                    fetchMatchesWithToken(storedToken);
                }
            };
            getTokenAndFetch();
        }, [])
    );

    const fetchMatchesWithToken = async (tkn: string) => {
        console.log('Fetching matches with token...');
        setLoading(true);
        try {
            const res = await api.get(`/matches?token=${tkn}`);
            console.log('Matches response:', JSON.stringify(res.data));
            setMatches(res.data || []);
        } catch (e: any) {
            console.error('Error fetching matches:', e?.response?.data || e?.message);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        if (localToken) {
            fetchMatchesWithToken(localToken);
        } else {
            setRefreshing(false);
        }
    };

    const handlePress = (match: any) => {
        // Navigate to chat with the other user
        const otherUser = match.user || match;
        router.push({
            pathname: `/chat/${otherUser.id}`,
            params: { user: JSON.stringify(otherUser) }
        });
    };

    const formatTime = (timestamp: string) => {
        if (!timestamp) return '';
        const date = new Date(timestamp);
        const now = new Date();
        const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) {
            return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        } else if (diffDays === 1) {
            return 'Yesterday';
        } else if (diffDays < 7) {
            return date.toLocaleDateString('en-US', { weekday: 'short' });
        } else {
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>الرسائل</Text>
            </View>
            
            {matches.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Ionicons name="chatbubbles-outline" size={70} color={theme.colors.textLight} />
                    <Text style={styles.emptyTitle}>لا توجد محادثات</Text>
                    <Text style={styles.emptyText}>عندما تحصل على تطابق، ستظهر المحادثات هنا</Text>
                    <TouchableOpacity style={styles.discoverButton} onPress={() => router.push('/discover')}>
                        <Text style={styles.discoverButtonText}>ابدأ الاكتشاف</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={matches}
                    keyExtractor={(item) => item.id}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.colors.primary]} />
                    }
                    renderItem={({ item }) => {
                        const flag = COUNTRIES.find(c => c.name === item.user?.country)?.flag || '🌍';
                        return (
                            <TouchableOpacity style={styles.chatItem} onPress={() => handlePress(item)}>
                                <Image 
                                    source={{ uri: item.user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.user?.name || 'U')}&size=100&background=random` }}
                                    style={styles.avatar}
                                />
                                <View style={styles.chatInfo}>
                                    <View style={styles.chatHeader}>
                                        <Text style={styles.chatName}>{item.user?.name}</Text>
                                        {item.last_message_time && (
                                            <Text style={styles.chatTime}>{formatTime(item.last_message_time)}</Text>
                                        )}
                                    </View>
                                    <View style={styles.chatPreview}>
                                        <Text style={styles.lastMessage} numberOfLines={1}>
                                            {item.last_message || `${flag} ${item.user?.city || 'Start chatting!'}`}
                                        </Text>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        );
                    }}
                    ItemSeparatorComponent={() => <View style={styles.separator} />}
                />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: theme.colors.text,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    emptyTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: theme.colors.text,
        marginTop: 20,
    },
    emptyText: {
        fontSize: 15,
        color: theme.colors.textSecondary,
        textAlign: 'center',
        marginTop: 10,
    },
    discoverButton: {
        backgroundColor: theme.colors.primary,
        paddingHorizontal: 30,
        paddingVertical: 14,
        borderRadius: 25,
        marginTop: 30,
    },
    discoverButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    chatItem: {
        flexDirection: 'row',
        padding: 16,
        alignItems: 'center',
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        marginRight: 14,
    },
    chatInfo: {
        flex: 1,
    },
    chatHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    chatName: {
        fontSize: 17,
        fontWeight: '600',
        color: theme.colors.text,
    },
    chatTime: {
        fontSize: 13,
        color: theme.colors.textSecondary,
    },
    chatPreview: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    lastMessage: {
        fontSize: 15,
        color: theme.colors.textSecondary,
        flex: 1,
    },
    separator: {
        height: 1,
        backgroundColor: '#f0f0f0',
        marginLeft: 90,
    },
});
