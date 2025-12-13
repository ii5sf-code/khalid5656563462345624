import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, SafeAreaView, ActivityIndicator } from 'react-native';
import { api } from '../../../shared/services/api';
import { theme } from '../../../shared/theme/theme';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const getToken = async () => {
    if (Platform.OS !== 'web') {
        return await SecureStore.getItemAsync('token');
    }
    return localStorage.getItem('token');
};

export const ChatListScreen = ({ type }: { type: 'matches' | 'chats' }) => {
    const [matches, setMatches] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMatches = async () => {
            try {
                const token = await getToken();
                if (!token) return;
                const res = await api.get(`/matches?token=${token}`);
                setMatches(res.data);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchMatches();
    }, []);

    const handlePress = (matchId: string) => {
        // Navigate to chat detail (TODO: Implement ChatDetail)
        // router.push(`/chat/${matchId}`);
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator color={theme.colors.primary} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>{type === 'matches' ? 'New Matches' : 'Messages'}</Text>
            </View>
            
            {matches.length === 0 ? (
                <View style={styles.center}>
                    <Text style={styles.emptyText}>No matches yet. Start swiping!</Text>
                </View>
            ) : (
                <FlatList
                    data={matches}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <TouchableOpacity style={styles.item} onPress={() => handlePress(item.id)}>
                            <View style={styles.avatar}>
                                <Text style={{fontSize: 24}}>👤</Text>
                            </View>
                            <View style={styles.info}>
                                <Text style={styles.name}>{item.user.name}</Text>
                                <Text style={styles.lastMsg} numberOfLines={1}>
                                    {item.last_message || "Start the conversation..."}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    )}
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
