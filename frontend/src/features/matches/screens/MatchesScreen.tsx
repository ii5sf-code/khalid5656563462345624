import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Image, SafeAreaView, ActivityIndicator, RefreshControl, Platform, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../../shared/theme/theme';
import { useAuthStore } from '../../auth/store/authStore';
import { api } from '../../../shared/services/api';
import { router } from 'expo-router';
import { COUNTRIES } from '../../../shared/types/user';
import { useFocusEffect } from '@react-navigation/native';
import * as SecureStore from 'expo-secure-store';

type TabType = 'liked' | 'likesMe' | 'favorites';

export const MatchesScreen = () => {
    const { user, token, checkAuth } = useAuthStore();
    const [activeTab, setActiveTab] = useState<TabType>('liked');
    const [liked, setLiked] = useState<any[]>([]);
    const [likesMe, setLikesMe] = useState<any[]>([]);
    const [favorites, setFavorites] = useState<any[]>([]);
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
            console.log('MatchesScreen - stored token:', storedToken ? 'exists' : 'missing');
            setLocalToken(storedToken);
            if (storedToken) {
                fetchAllData(storedToken);
            } else {
                setLoading(false);
            }
        };
        getToken();
    }, []);

    // Fetch on focus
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
                    fetchAllData(storedToken);
                }
            };
            getTokenAndFetch();
        }, [])
    );

    const fetchAllData = async (tkn: string) => {
        setLoading(true);
        try {
            // Fetch all three at once
            const [likedRes, likesMeRes, favoritesRes] = await Promise.all([
                api.get(`/likes/sent?token=${tkn}`),
                api.get(`/likes/received?token=${tkn}`),
                api.get(`/favorites?token=${tkn}`)
            ]);
            
            console.log('Liked:', likedRes.data?.users?.length || 0);
            console.log('Likes Me:', likesMeRes.data?.users?.length || 0);
            console.log('Favorites:', favoritesRes.data?.users?.length || 0);
            
            setLiked(likedRes.data?.users || []);
            setLikesMe(likesMeRes.data?.users || []);
            setFavorites(favoritesRes.data?.users || []);
        } catch (e: any) {
            console.error('Error fetching data:', e?.response?.data || e?.message);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        if (localToken) {
            fetchAllData(localToken);
        } else {
            setRefreshing(false);
        }
    };

    const openProfile = (profile: any) => {
        router.push({
            pathname: '/profile-view',
            params: { user: JSON.stringify(profile) }
        });
    };

    // Remove like (unlike)
    const handleUnlike = async (userId: string, userName: string) => {
        Alert.alert(
            'إلغاء الإعجاب',
            `هل تريد إلغاء الإعجاب بـ ${userName}؟`,
            [
                { text: 'إلغاء', style: 'cancel' },
                {
                    text: 'نعم',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await api.post(`/likes/remove?token=${localToken}`, { target_user_id: userId });
                            setLiked(liked.filter(u => u.id !== userId));
                            Alert.alert('تم', 'تم إلغاء الإعجاب');
                        } catch (e) {
                            Alert.alert('خطأ', 'فشل في إلغاء الإعجاب');
                        }
                    }
                }
            ]
        );
    };

    // Remove from favorites
    const handleRemoveFavorite = async (userId: string, userName: string) => {
        Alert.alert(
            'إزالة من المفضلة',
            `هل تريد إزالة ${userName} من المفضلة؟`,
            [
                { text: 'إلغاء', style: 'cancel' },
                {
                    text: 'نعم',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await api.post(`/favorites/remove?token=${localToken}`, { user_id: userId });
                            setFavorites(favorites.filter(u => u.id !== userId));
                            Alert.alert('تم', 'تمت الإزالة من المفضلة');
                        } catch (e) {
                            Alert.alert('خطأ', 'فشل في الإزالة من المفضلة');
                        }
                    }
                }
            ]
        );
    };

    const getCurrentData = () => {
        switch(activeTab) {
            case 'liked': return liked;
            case 'likesMe': return likesMe;
            case 'favorites': return favorites;
            default: return [];
        }
    };

    const renderUserCard = ({ item }: { item: any }) => {
        const flag = COUNTRIES.find(c => c.name === item.country)?.flag || '🌍';
        
        return (
            <TouchableOpacity style={styles.userCard} onPress={() => openProfile(item)}>
                <Image 
                    source={{ uri: item.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&size=200&background=random` }}
                    style={styles.userImage}
                />
                <View style={styles.userOverlay}>
                    <Text style={styles.userName}>{item.name}, {item.age}</Text>
                    <Text style={styles.userLocation}>{flag} {item.city}</Text>
                </View>
                
                {/* Remove Button - only show for liked and favorites tabs */}
                {(activeTab === 'liked' || activeTab === 'favorites') && (
                    <TouchableOpacity 
                        style={styles.removeBtn}
                        onPress={() => activeTab === 'liked' 
                            ? handleUnlike(item.id, item.name)
                            : handleRemoveFavorite(item.id, item.name)
                        }
                    >
                        <Ionicons name="close-circle" size={28} color="#FF4458" />
                    </TouchableOpacity>
                )}
                
                {activeTab === 'favorites' && (
                    <View style={styles.favoriteIcon}>
                        <Ionicons name="star" size={20} color="#FFD700" />
                    </View>
                )}
            </TouchableOpacity>
        );
    };

    const getEmptyMessage = () => {
        switch(activeTab) {
            case 'liked': return { title: 'لم تُعجب بأحد بعد', subtitle: 'ابدأ باستكشاف الملفات الشخصية' };
            case 'likesMe': return { title: 'لم يُعجب بك أحد بعد', subtitle: 'أكمل ملفك الشخصي لزيادة فرصك' };
            case 'favorites': return { title: 'لا يوجد مفضلين', subtitle: 'أضف أشخاص للمفضلة من ملفهم الشخصي' };
            default: return { title: '', subtitle: '' };
        }
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>الإعجابات ❤️</Text>
                </View>
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                </View>
            </SafeAreaView>
        );
    }

    const data = getCurrentData();
    const emptyMsg = getEmptyMessage();

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>الإعجابات ❤️</Text>
            </View>

            {/* Tabs */}
            <View style={styles.tabContainer}>
                <TouchableOpacity 
                    style={[styles.tab, activeTab === 'liked' && styles.activeTab]}
                    onPress={() => setActiveTab('liked')}
                >
                    <Text style={[styles.tabText, activeTab === 'liked' && styles.activeTabText]}>
                        أعجبتني ({liked.length})
                    </Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                    style={[styles.tab, activeTab === 'likesMe' && styles.activeTab]}
                    onPress={() => setActiveTab('likesMe')}
                >
                    <Text style={[styles.tabText, activeTab === 'likesMe' && styles.activeTabText]}>
                        أعجبتهم ({likesMe.length})
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={[styles.tab, activeTab === 'favorites' && styles.activeTab]}
                    onPress={() => setActiveTab('favorites')}
                >
                    <Text style={[styles.tabText, activeTab === 'favorites' && styles.activeTabText]}>
                        ⭐ المفضلة ({favorites.length})
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Content */}
            {data.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Ionicons 
                        name={activeTab === 'favorites' ? 'star-outline' : 'heart-outline'} 
                        size={80} 
                        color={theme.colors.textLight} 
                    />
                    <Text style={styles.emptyTitle}>{emptyMsg.title}</Text>
                    <Text style={styles.emptyText}>{emptyMsg.subtitle}</Text>
                    <TouchableOpacity style={styles.discoverButton} onPress={() => router.push('/discover')}>
                        <Text style={styles.discoverButtonText}>ابدأ الاكتشاف</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={data}
                    renderItem={renderUserCard}
                    keyExtractor={(item) => item.id}
                    numColumns={2}
                    contentContainerStyle={styles.grid}
                    columnWrapperStyle={styles.row}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.colors.primary]} />
                    }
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
        padding: 20,
        paddingBottom: 10,
        backgroundColor: '#fff',
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: theme.colors.text,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        paddingHorizontal: 10,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    tab: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 20,
        marginHorizontal: 4,
    },
    activeTab: {
        backgroundColor: theme.colors.primaryLight,
    },
    tabText: {
        fontSize: 13,
        color: theme.colors.textSecondary,
        fontWeight: '500',
    },
    activeTabText: {
        color: theme.colors.primary,
        fontWeight: '600',
    },
    grid: {
        padding: 10,
    },
    row: {
        justifyContent: 'space-between',
    },
    userCard: {
        width: '48%',
        aspectRatio: 0.8,
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 12,
        backgroundColor: '#fff',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
    },
    userImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    userOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 12,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    userName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
    },
    userLocation: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.9)',
        marginTop: 2,
    },
    favoriteIcon: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: 15,
        padding: 5,
    },
    removeBtn: {
        position: 'absolute',
        top: 6,
        left: 6,
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderRadius: 20,
        padding: 4,
        zIndex: 10,
        elevation: 10,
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
        textAlign: 'center',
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
