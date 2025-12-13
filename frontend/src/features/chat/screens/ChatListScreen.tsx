import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, SafeAreaView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../../shared/services/api';
import { theme } from '../../../shared/theme/theme';
import { router } from 'expo-router';
import { useAuthStore } from '../../auth/store/authStore';
import { COUNTRIES } from '../../../shared/types/user';

export const ChatListScreen = ({ type }: { type: 'matches' | 'chats' }) => {
    const { token } = useAuthStore();
    const [matches, setMatches] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMatches();
    }, []);

    const fetchMatches = async () => {
        if (!token) return;
        try {
            const res = await api.get(`/matches?token=${token}`);
            setMatches(res.data || []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handlePress = (match: any) => {
        router.push({
            pathname: `/chat/${match.id}`,
            params: { user: JSON.stringify(match.user) }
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
        backgroundColor: theme.colors.background,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.border,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    emptyText: {
        color: theme.colors.textSecondary,
        fontSize: 16,
    },
    item: {
        flexDirection: 'row',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
        alignItems: 'center',
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#eee',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    info: {
        flex: 1,
    },
    name: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    lastMsg: {
        fontSize: 14,
        color: theme.colors.textSecondary,
    },
});
