import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Image, SafeAreaView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../../shared/theme/theme';
import { useAuthStore } from '../../auth/store/authStore';
import { api } from '../../../shared/services/api';
import { router } from 'expo-router';
import { COUNTRIES, SubscriptionTier } from '../../../shared/types/user';

type TabType = 'matches' | 'liked' | 'likesMe';

export const MatchesScreen = () => {
    const { user, token } = useAuthStore();
    const [activeTab, setActiveTab] = useState<TabType>('liked');
    const [matches, setMatches] = useState<any[]>([]);
    const [liked, setLiked] = useState<any[]>([]);
    const [likesMe, setLikesMe] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [initialLoad, setInitialLoad] = useState(true);

    const isPremium = true; // مؤقتاً للاختبار

    useEffect(() => {
        if (token) {
            fetchData();
        } else {
            setInitialLoad(false);
        }
    }, [activeTab, token]);

    const fetchData = async () => {
        console.log('fetchData called - activeTab:', activeTab, 'token:', token ? 'exists' : 'missing');
        if (!token) {
            console.log('No token, setting initialLoad to false');
            setInitialLoad(false);
            return;
        }
        setLoading(true);
        try {
            if (activeTab === 'matches') {
                console.log('Fetching matches...');
                const res = await api.get(`/matches?token=${token}`);
                console.log('Matches response:', res.data);
                setMatches(res.data || []);
            } else if (activeTab === 'liked') {
                console.log('Fetching liked users...');
                const res = await api.get(`/likes/sent?token=${token}`);
                console.log('Liked response:', res.data);
                const users = res.data?.users || [];
                console.log('Setting liked users:', users.length);
                setLiked(users);
            } else if (activeTab === 'likesMe') {
                console.log('Fetching users who liked me...');
                const res = await api.get(`/likes/received?token=${token}`);
                console.log('Likes me response:', res.data);
                const users = res.data?.users || [];
                console.log('Setting likesMe users:', users.length);
                setLikesMe(users);
            }
        } catch (e: any) {
            console.log('Error fetching data:', e?.response?.data || e?.message || e);
        } finally {
            console.log('fetchData complete, setting loading to false');
            setLoading(false);
            setInitialLoad(false);
        }
    };

    const openProfile = (profile: any) => {
        router.push({
            pathname: '/profile-view',
            params: { user: JSON.stringify(profile) }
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
                <Ionicons name="chevron-forward" size={20} color={theme.colors.textSecondary} />
            </TouchableOpacity>
        );
    };

    const renderBlurredCard = ({ item, index }: { item: any; index: number }) => (
        <View style={styles.blurredCard}>
            <View style={styles.blurredImage}>
                <Ionicons name="person" size={40} color="#ccc" />
            </View>
            <View style={styles.blurredInfo}>
                <View style={styles.blurredText} />
                <View style={[styles.blurredText, { width: '60%' }]} />
            </View>
            {index === 0 && (
                <View style={styles.unlockOverlay}>
                    <Ionicons name="lock-closed" size={24} color="#fff" />
                    <Text style={styles.unlockText}>Upgrade to see</Text>
                </View>
            )}
        </View>
    );

    const renderPremiumLock = () => (
        <View style={styles.premiumLock}>
            <Ionicons name="lock-closed" size={60} color={theme.colors.primary} />
            <Text style={styles.premiumTitle}>Premium Feature</Text>
            <Text style={styles.premiumText}>
                {activeTab === 'liked' 
                    ? 'See who you liked and manage your likes'
                    : 'See who liked you and match instantly'}
            </Text>
            <TouchableOpacity style={styles.upgradeButton} onPress={() => router.push('/subscription')}>
                <Text style={styles.upgradeButtonText}>Upgrade Now</Text>
            </TouchableOpacity>
        </View>
    );

    const getData = () => {
        if (activeTab === 'matches') return matches;
        if (activeTab === 'liked') return isPremium ? liked : [1, 2, 3]; // Fake data for blur
        if (activeTab === 'likesMe') return isPremium ? likesMe : [1, 2, 3];
        return [];
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Matches</Text>
            </View>

            {/* Tabs */}
            <View style={styles.tabsContainer}>
                <TouchableOpacity 
                    style={[styles.tab, activeTab === 'matches' && styles.activeTab]}
                    onPress={() => setActiveTab('matches')}
                >
                    <Text style={[styles.tabText, activeTab === 'matches' && styles.activeTabText]}>
                        Matches ({matches.length})
                    </Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                    style={[styles.tab, activeTab === 'liked' && styles.activeTab]}
                    onPress={() => setActiveTab('liked')}
                >
                    <View style={styles.tabContent}>
                        <Text style={[styles.tabText, activeTab === 'liked' && styles.activeTabText]}>
                            I Liked
                        </Text>
                        {!isPremium && <Ionicons name="lock-closed" size={14} color={theme.colors.textSecondary} style={{marginLeft: 4}} />}
                    </View>
                </TouchableOpacity>
                
                <TouchableOpacity 
                    style={[styles.tab, activeTab === 'likesMe' && styles.activeTab]}
                    onPress={() => setActiveTab('likesMe')}
                >
                    <View style={styles.tabContent}>
                        <Text style={[styles.tabText, activeTab === 'likesMe' && styles.activeTabText]}>
                            Likes Me
                        </Text>
                        {!isPremium && <Ionicons name="lock-closed" size={14} color={theme.colors.textSecondary} style={{marginLeft: 4}} />}
                    </View>
                </TouchableOpacity>
            </View>

            {/* Content */}
            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                </View>
            ) : getData().length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Ionicons 
                        name={activeTab === 'matches' ? 'heart-outline' : activeTab === 'liked' ? 'heart' : 'heart-half'}
                        size={60} 
                        color={theme.colors.textLight} 
                    />
                    <Text style={styles.emptyTitle}>
                        {activeTab === 'matches' ? 'No matches yet' : activeTab === 'liked' ? 'No likes sent' : 'No likes received'}
                    </Text>
                    <Text style={styles.emptyText}>Start swiping to find your match!</Text>
                </View>
            ) : !isPremium && activeTab !== 'matches' ? (
                <View>
                    <FlatList
                        data={[1, 2, 3]}
                        renderItem={renderBlurredCard}
                        keyExtractor={(_, i) => i.toString()}
                        contentContainerStyle={styles.listContent}
                    />
                    {renderPremiumLock()}
                </View>
            ) : (
                <FlatList
                    data={getData()}
                    renderItem={renderUserCard}
                    keyExtractor={(item) => item.id || item.toString()}
                    contentContainerStyle={styles.listContent}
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
        backgroundColor: '#fff',
        paddingVertical: 15,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: theme.colors.text,
    },
    tabsContainer: {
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
        marginHorizontal: 5,
    },
    activeTab: {
        backgroundColor: theme.colors.primaryLight,
    },
    tabContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    tabText: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.textSecondary,
    },
    activeTabText: {
        color: theme.colors.primary,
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
    blurredCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 12,
        marginBottom: 12,
        opacity: 0.5,
    },
    blurredImage: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: '#eee',
        marginRight: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    blurredInfo: {
        flex: 1,
    },
    blurredText: {
        height: 14,
        backgroundColor: '#eee',
        borderRadius: 7,
        marginBottom: 8,
        width: '80%',
    },
    unlockOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.7)',
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    unlockText: {
        color: '#fff',
        fontWeight: '600',
        marginTop: 8,
    },
    premiumLock: {
        alignItems: 'center',
        padding: 30,
        marginTop: -50,
    },
    premiumTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: theme.colors.text,
        marginTop: 15,
    },
    premiumText: {
        fontSize: 15,
        color: theme.colors.textSecondary,
        textAlign: 'center',
        marginTop: 10,
        lineHeight: 22,
    },
    upgradeButton: {
        backgroundColor: theme.colors.primary,
        paddingHorizontal: 40,
        paddingVertical: 15,
        borderRadius: 30,
        marginTop: 25,
    },
    upgradeButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: theme.colors.text,
        marginTop: 20,
    },
    emptyText: {
        fontSize: 15,
        color: theme.colors.textSecondary,
        marginTop: 10,
        textAlign: 'center',
    },
});
