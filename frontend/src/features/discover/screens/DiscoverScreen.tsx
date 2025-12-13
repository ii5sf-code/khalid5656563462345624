import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, Image, TouchableOpacity, SafeAreaView, Animated, PanResponder, ActivityIndicator, Platform } from 'react-native';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../../../shared/theme/theme';
import { useAuthStore } from '../../auth/store/authStore';
import { useDiscoverStore } from '../store/discoverStore';
import { FilterModal } from '../components/FilterModal';
import { MatchModal } from '../components/MatchModal';
import { COUNTRIES, HEALTH_STATUS_DATA, SKIN_TONE_DATA } from '../../../shared/types/user';
import { VerificationBadge, getBadgeIcon } from '../../../shared/components/VerificationBadge';
import { router } from 'expo-router';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SWIPE_THRESHOLD = 120;

export const DiscoverScreen = () => {
    const { user } = useAuthStore();
    const { recommendations, loading, fetchRecommendations, swipe, match, clearMatch } = useDiscoverStore();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [showFilters, setShowFilters] = useState(false);

    const position = useRef(new Animated.ValueXY()).current;

    useEffect(() => {
        fetchRecommendations();
    }, []);

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => false,
            onMoveShouldSetPanResponder: (_, gesture) => {
                // Only capture horizontal swipes, not taps
                return Math.abs(gesture.dx) > 10 || Math.abs(gesture.dy) > 10;
            },
            onPanResponderMove: (_, gesture) => {
                position.setValue({ x: gesture.dx, y: gesture.dy });
            },
            onPanResponderRelease: (_, gesture) => {
                if (gesture.dx > SWIPE_THRESHOLD) {
                    swipeRight();
                } else if (gesture.dx < -SWIPE_THRESHOLD) {
                    swipeLeft();
                } else {
                    Animated.spring(position, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
                }
            },
        })
    ).current;

    const swipeLeft = () => {
        Animated.timing(position, { toValue: { x: -SCREEN_WIDTH * 1.5, y: 0 }, duration: 300, useNativeDriver: false }).start(() => {
            handleSwipe('pass');
        });
    };

    const swipeRight = () => {
        Animated.timing(position, { toValue: { x: SCREEN_WIDTH * 1.5, y: 0 }, duration: 300, useNativeDriver: false }).start(() => {
            handleSwipe('like');
        });
    };

    const handleSwipe = async (action: 'like' | 'pass') => {
        const profile = recommendations[currentIndex];
        if (profile) {
            await swipe(profile.id, action);
        }
        position.setValue({ x: 0, y: 0 });
        setCurrentIndex(prev => prev + 1);
    };

    const currentProfile = recommendations && recommendations.length > currentIndex ? recommendations[currentIndex] : null;
    const cardRotate = position.x.interpolate({ inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2], outputRange: ['-10deg', '0deg', '10deg'] });
    const likeOpacity = position.x.interpolate({ inputRange: [0, SWIPE_THRESHOLD], outputRange: [0, 1] });
    const nopeOpacity = position.x.interpolate({ inputRange: [-SWIPE_THRESHOLD, 0], outputRange: [1, 0] });

    if (loading && recommendations.length === 0) {
        return (
            <SafeAreaView style={styles.container}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </SafeAreaView>
        );
    }

    if (!currentProfile) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.emptyContainer}>
                    <MaterialCommunityIcons name="cards-heart-outline" size={80} color={theme.colors.textLight} />
                    <Text style={styles.emptyTitle}>No more profiles</Text>
                    <Text style={styles.emptySubtitle}>Adjust your filters or check back later</Text>
                    <TouchableOpacity style={styles.filterButton} onPress={() => setShowFilters(true)}>
                        <Text style={styles.filterButtonText}>Adjust Filters</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    const countryFlag = COUNTRIES.find(c => c.name === currentProfile.country)?.flag || '🌍';
    const healthIcon = HEALTH_STATUS_DATA.find(h => h.value === currentProfile.health_status)?.icon || '';
    const skinIcon = SKIN_TONE_DATA.find(s => s.value === currentProfile.skin_tone)?.icon || '';

    const openProfile = () => {
        router.push({
            pathname: '/profile-view',
            params: { user: JSON.stringify(currentProfile) }
        });
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Image source={require('../../../../assets/images/icon.png')} style={styles.logo} resizeMode="contain" />
                <TouchableOpacity onPress={() => setShowFilters(true)} style={styles.filterIcon}>
                    <Ionicons name="options" size={26} color={theme.colors.text} />
                </TouchableOpacity>
            </View>

            {/* Card Container - Full Screen */}
            <View style={styles.cardContainer}>
                <Animated.View
                    style={[styles.card, { transform: [{ translateX: position.x }, { translateY: position.y }, { rotate: cardRotate }] }]}
                    {...panResponder.panHandlers}
                >
                    {/* Full Screen Image */}
                    <Image
                        source={{ uri: currentProfile.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentProfile.name)}&size=600&background=random` }}
                        style={styles.cardImage}
                    />

                    {/* LIKE Overlay */}
                    <Animated.View style={[styles.overlayLabel, styles.likeLabel, { opacity: likeOpacity }]}>
                        <Text style={styles.overlayText}>LIKE</Text>
                    </Animated.View>

                    {/* NOPE Overlay */}
                    <Animated.View style={[styles.overlayLabel, styles.nopeLabel, { opacity: nopeOpacity }]}>
                        <Text style={[styles.overlayText, { color: '#FF4458' }]}>NOPE</Text>
                    </Animated.View>

                    {/* Info Overlay - Bottom with Gradient */}
                    <TouchableOpacity onPress={openProfile} style={styles.infoOverlayTouchable} activeOpacity={0.95}>
                        <LinearGradient
                            colors={['transparent', 'rgba(0,0,0,0.5)', 'rgba(0,0,0,0.85)', 'rgba(0,0,0,0.95)']}
                            locations={[0, 0.3, 0.6, 1]}
                            style={styles.infoGradient}
                        >
                            {/* Top Info Tags */}
                            <View style={styles.topTags}>
                                <View style={styles.tagPill}>
                                    <Text style={styles.tagText}>{countryFlag} {currentProfile.country}</Text>
                                </View>
                                {currentProfile.employment && (
                                    <View style={styles.tagPill}>
                                        <Ionicons name="briefcase" size={14} color="#fff" />
                                        <Text style={styles.tagText}>{currentProfile.job_title || currentProfile.employment}</Text>
                                    </View>
                                )}
                            </View>

                            {/* Main Info */}
                            <View style={styles.mainInfo}>
                                <Text style={styles.nameText}>{currentProfile.name}, {currentProfile.age}</Text>
                                <View style={styles.locationRow}>
                                    <Ionicons name="location" size={16} color="#fff" />
                                    <Text style={styles.locationText}>{currentProfile.city}, {currentProfile.country}</Text>
                                </View>
                            </View>

                            {/* Info Pills Row - All Important Info */}
                            <View style={styles.infoPillsRow}>
                                {currentProfile.religion && (
                                    <View style={styles.infoPill}>
                                        <Text style={styles.infoPillText}>🕌 {currentProfile.religion}</Text>
                                    </View>
                                )}
                                {currentProfile.marital_status && (
                                    <View style={styles.infoPill}>
                                        <Text style={styles.infoPillText}>💍 {currentProfile.marital_status}</Text>
                                    </View>
                                )}
                                {currentProfile.height && (
                                    <View style={styles.infoPill}>
                                        <Text style={styles.infoPillText}>📏 {currentProfile.height}cm</Text>
                                    </View>
                                )}
                                {currentProfile.skin_tone && (
                                    <View style={styles.infoPill}>
                                        <Text style={styles.infoPillText}>{skinIcon} {currentProfile.skin_tone}</Text>
                                    </View>
                                )}
                                {currentProfile.health_status && (
                                    <View style={[styles.infoPill, currentProfile.health_status !== 'Healthy' && styles.warningPill]}>
                                        <Text style={styles.infoPillText}>{healthIcon} {currentProfile.health_status}</Text>
                                    </View>
                                )}
                            </View>

                            {/* Bio */}
                            {currentProfile.bio && (
                                <Text style={styles.bioText} numberOfLines={2}>{currentProfile.bio}</Text>
                            )}
                            
                            {/* Tap to view profile hint */}
                            <Text style={styles.tapHint}>👆 اضغط لعرض الملف الكامل</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </Animated.View>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionsContainer}>
                <TouchableOpacity style={[styles.actionButton, styles.nopeButton]} onPress={swipeLeft}>
                    <Ionicons name="close" size={32} color="#FF4458" />
                </TouchableOpacity>

                <TouchableOpacity style={[styles.actionButton, styles.superLikeButton]} onPress={() => handleSwipe('like')}>
                    <FontAwesome5 name="star" size={24} color="#2196F3" />
                </TouchableOpacity>

                <TouchableOpacity style={[styles.actionButton, styles.likeButton]} onPress={swipeRight}>
                    <Ionicons name="heart" size={32} color="#4CD964" />
                </TouchableOpacity>
            </View>

            <FilterModal
                visible={showFilters}
                onClose={() => setShowFilters(false)}
                filters={user?.preferences || { age_min: 18, age_max: 50, preferred_religions: [], preferred_sects: [], preferred_countries: [], preferred_nationalities: [] }}
                onApply={(filters) => {
                    setShowFilters(false);
                    // Apply filters
                }}
            />

            {/* Match Popup */}
            <MatchModal
                visible={!!match}
                matchedUser={match}
                currentUser={user}
                onClose={clearMatch}
            />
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
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 10,
        backgroundColor: '#fff',
    },
    logo: {
        width: 120,
        height: 35,
    },
    filterIcon: {
        padding: 8,
    },
    cardContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 10,
        paddingBottom: 10,
    },
    card: {
        width: SCREEN_WIDTH - 20,
        height: SCREEN_HEIGHT * 0.68,
        borderRadius: 20,
        overflow: 'hidden',
        backgroundColor: '#000',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    cardImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    overlayLabel: {
        position: 'absolute',
        top: 50,
        padding: 10,
        borderWidth: 4,
        borderRadius: 10,
    },
    likeLabel: {
        right: 30,
        borderColor: '#4CD964',
    },
    nopeLabel: {
        left: 30,
        borderColor: '#FF4458',
    },
    overlayText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#4CD964',
    },
    infoOverlayTouchable: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 10,
    },
    infoGradient: {
        paddingTop: 80,
        paddingBottom: 20,
        paddingHorizontal: 20,
    },
    topTags: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 12,
    },
    tagPill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 6,
    },
    tagText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '600',
    },
    mainInfo: {
        marginBottom: 10,
    },
    nameText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 5,
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 4,
    },
    locationText: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: 16,
    },
    infoPillsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 10,
    },
    infoPill: {
        backgroundColor: 'rgba(255,255,255,0.15)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 15,
    },
    infoPillText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '500',
    },
    warningPill: {
        backgroundColor: 'rgba(255,193,7,0.3)',
    },
    bioText: {
        color: 'rgba(255,255,255,0.85)',
        fontSize: 14,
        lineHeight: 20,
    },
    tapHint: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: 12,
        marginTop: 10,
        textAlign: 'center',
    },
    actionsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 15,
        gap: 25,
        backgroundColor: '#fff',
    },
    actionButton: {
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.15,
        shadowRadius: 5,
        elevation: 5,
    },
    nopeButton: {
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#FF4458',
    },
    superLikeButton: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#2196F3',
    },
    likeButton: {
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#4CD964',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    emptyTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: theme.colors.text,
        marginTop: 20,
    },
    emptySubtitle: {
        fontSize: 16,
        color: theme.colors.textSecondary,
        textAlign: 'center',
        marginTop: 10,
    },
    filterButton: {
        backgroundColor: theme.colors.primary,
        paddingHorizontal: 30,
        paddingVertical: 15,
        borderRadius: 30,
        marginTop: 30,
    },
    filterButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
});
