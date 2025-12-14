import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, SafeAreaView, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../../shared/theme/theme';
import { useAuthStore } from '../../auth/store/authStore';
import { api } from '../../../shared/services/api';
import { router } from 'expo-router';
import { COUNTRIES } from '../../../shared/types/user';
import { useFocusEffect } from '@react-navigation/native';

export const FavoritesScreen = () => {
    const { token, checkAuth } = useAuthStore();
    const [favorites, setFavorites] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useFocusEffect(
        useCallback(() => {
            const init = async () => {
                // Check auth if no token
                if (!token) {
                    await checkAuth();
                }
            };
            init();
        }, [])
    );

    useFocusEffect(
        useCallback(() => {
            if (token) {
                fetchFavorites();
            } else {
                setLoading(false);
            }
        }, [token])
    );

    const fetchFavorites = async () => {
        if (!token) return;
        setLoading(true);
        try {
            const res = await api.get(`/favorites?token=${token}`);
            setFavorites(res.data?.users || []);
        } catch (e) {
            console.error('Error fetching favorites:', e);
        } finally {
            setLoading(false);
        }
    };

    const removeFavorite = async (userId: string) => {
        Alert.alert(
            'إزالة من المفضلة',
            'هل تريد إزالة هذا الشخص من المفضلة؟',
            [
                { text: 'إلغاء', style: 'cancel' },
                {
                    text: 'إزالة',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await api.post(`/favorites/remove?token=${token}`, { user_id: userId });
                            setFavorites(prev => prev.filter(u => u.id !== userId));
                        } catch (e) {
                            Alert.alert('خطأ', 'فشل في إزالة المفضلة');
                        }
                    }
                }
            ]
        );
    };

    const openProfile = (user: any) => {
        router.push({
            pathname: '/profile-view',
            params: { user: JSON.stringify(user) }
        });
    };

    const renderUserCard = ({ item }: { item: any }) => {
        const flag = COUNTRIES.find(c => c.name === item.country)?.flag || '🌍';
        
        return (
            <TouchableOpacity style={styles.userCard} onPress={() => openProfile(item)}>
                <Image 
                    source={{ uri: item.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&size=200&background=random` }}
                    style={styles.userImage}
                />
                <View style={styles.userInfo}>
                    <Text style={styles.userName}>{item.name}, {item.age}</Text>
                    <Text style={styles.userLocation}>{flag} {item.city}, {item.country}</Text>
                    {item.religion && (
                        <Text style={styles.userDetail}>🕌 {item.religion}</Text>
                    )}
                </View>
                <TouchableOpacity 
                    style={styles.removeButton}
                    onPress={() => removeFavorite(item.id)}
                >
                    <Ionicons name="heart" size={24} color={theme.colors.primary} />
                </TouchableOpacity>
            </TouchableOpacity>
        );
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color="#000" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>المفضلة</Text>
                    <View style={{ width: 40 }} />
                </View>
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>المفضلة ⭐</Text>
                <View style={{ width: 40 }} />
            </View>

            {favorites.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Ionicons name="star-outline" size={80} color={theme.colors.textLight} />
                    <Text style={styles.emptyTitle}>لا يوجد مفضلات</Text>
                    <Text style={styles.emptyText}>أضف أشخاص للمفضلة من خلال الضغط على نجمة في ملفهم الشخصي</Text>
                    <TouchableOpacity style={styles.discoverButton} onPress={() => router.push('/discover')}>
                        <Text style={styles.discoverButtonText}>ابدأ الاكتشاف</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={favorites}
                    renderItem={renderUserCard}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    backButton: {
        padding: 8,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: theme.colors.text,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        padding: 15,
    },
    userCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 12,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    userImage: {
        width: 70,
        height: 70,
        borderRadius: 35,
        marginRight: 12,
    },
    userInfo: {
        flex: 1,
    },
    userName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: theme.colors.text,
    },
    userLocation: {
        fontSize: 14,
        color: theme.colors.textSecondary,
        marginTop: 2,
    },
    userDetail: {
        fontSize: 13,
        color: theme.colors.textSecondary,
        marginTop: 4,
    },
    removeButton: {
        padding: 10,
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
        lineHeight: 22,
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
});
