import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, Image, TouchableOpacity, SafeAreaView, Animated, PanResponder, ActivityIndicator, Modal, ScrollView } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../../../shared/theme/theme';
import { useAuthStore } from '../../auth/store/authStore';
import { useDiscoverStore } from '../store/discoverStore';
import { FilterModal } from '../components/FilterModal';
import { MatchModal } from '../components/MatchModal';
import { COUNTRIES, HEALTH_STATUS_DATA, SKIN_TONE_DATA } from '../../../shared/types/user';
import { router } from 'expo-router';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SWIPE_THRESHOLD = 120;
const SWIPE_UP_THRESHOLD = -80;

export const DiscoverScreen = () => {
    const { user } = useAuthStore();
    const { recommendations, loading, fetchRecommendations, swipe, match, clearMatch } = useDiscoverStore();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [showFilters, setShowFilters] = useState(false);
    const [showFullImage, setShowFullImage] = useState(false);

    const position = useRef(new Animated.ValueXY()).current;

    useEffect(() => {
        fetchRecommendations();
    }, []);

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => false,
            onMoveShouldSetPanResponder: (_, gesture) => {
                return Math.abs(gesture.dx) > 15 || Math.abs(gesture.dy) > 15;
            },
            onPanResponderMove: (_, gesture) => {
                position.setValue({ x: gesture.dx, y: gesture.dy });
            },
            onPanResponderRelease: (_, gesture) => {
                // Swipe Right = Like
                if (gesture.dx > SWIPE_THRESHOLD) {
                    swipeRight();
                } 
                // Swipe Left = Pass
                else if (gesture.dx < -SWIPE_THRESHOLD) {
                    swipeLeft();
                }
                // Swipe Up = Open Profile
                else if (gesture.dy < SWIPE_UP_THRESHOLD) {
                    Animated.spring(position, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
                    openProfile();
                }
                else {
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
    const cardRotate = position.x.interpolate({ inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2], outputRange: ['-8deg', '0deg', '8deg'] });
    const likeOpacity = position.x.interpolate({ inputRange: [0, SWIPE_THRESHOLD], outputRange: [0, 1] });
    const nopeOpacity = position.x.interpolate({ inputRange: [-SWIPE_THRESHOLD, 0], outputRange: [1, 0] });

    const openProfile = () => {
        if (currentProfile) {
            router.push({
                pathname: '/profile-view',
                params: { user: JSON.stringify(currentProfile) }
            });
        }
    };

    if (loading && recommendations.length === 0) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                    <Text style={styles.loadingText}>جاري البحث...</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (!currentProfile) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.emptyContainer}>
                    <MaterialCommunityIcons name="cards-heart-outline" size={100} color={theme.colors.textLight} />
                    <Text style={styles.emptyTitle}>لا يوجد ملفات</Text>
                    <Text style={styles.emptySubtitle}>عدّل الفلاتر أو عد لاحقاً</Text>
                    <TouchableOpacity style={styles.filterBtn} onPress={() => setShowFilters(true)}>
                        <Ionicons name="options" size={20} color="#fff" />
                        <Text style={styles.filterBtnText}>تعديل الفلاتر</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    const countryFlag = COUNTRIES.find(c => c.name === currentProfile.country)?.flag || '🌍';
    const skinIcon = SKIN_TONE_DATA.find(s => s.value === currentProfile.skin_tone)?.icon || '';

    return (
        <View style={styles.container}>
            {/* Full Screen Card */}
            <Animated.View
                style={[styles.fullCard, { transform: [{ translateX: position.x }, { translateY: position.y }, { rotate: cardRotate }] }]}
                {...panResponder.panHandlers}
            >
                {/* Background Image */}
                <TouchableOpacity 
                    activeOpacity={1} 
                    style={styles.imageContainer}
                    onPress={() => setShowFullImage(true)}
                >
                    <Image
                        source={{ uri: currentProfile.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentProfile.name)}&size=800&background=random` }}
                        style={styles.fullImage}
                    />
                </TouchableOpacity>

                {/* Top Bar - Filter */}
                <SafeAreaView style={styles.topBar}>
                    <View style={styles.topBarContent}>
                        <Text style={styles.logoText}>HalalVoice</Text>
                        <TouchableOpacity onPress={() => setShowFilters(true)} style={styles.filterIconBtn}>
                            <Ionicons name="options" size={24} color="#fff" />
                        </TouchableOpacity>
                    </View>
                </SafeAreaView>

                {/* LIKE/NOPE Overlays */}
                <Animated.View style={[styles.overlayLabel, styles.likeLabel, { opacity: likeOpacity }]}>
                    <Text style={styles.likeText}>LIKE</Text>
                </Animated.View>
                <Animated.View style={[styles.overlayLabel, styles.nopeLabel, { opacity: nopeOpacity }]}>
                    <Text style={styles.nopeText}>NOPE</Text>
                </Animated.View>

                {/* Bottom Info + Buttons */}
                <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.4)', 'rgba(0,0,0,0.85)']}
                    locations={[0, 0.3, 1]}
                    style={styles.bottomGradient}
                >
                    {/* User Info */}
                    <TouchableOpacity onPress={openProfile} activeOpacity={0.9}>
                        <View style={styles.userInfoSection}>
                            <View style={styles.nameRow}>
                                <Text style={styles.userName}>{currentProfile.name}, {currentProfile.age}</Text>
                                {currentProfile.subscription_tier && currentProfile.subscription_tier !== 'Basic' && (
                                    <View style={styles.verifiedBadge}>
                                        <Text style={styles.verifiedText}>
                                            {currentProfile.subscription_tier === 'Super VIP' ? '👑' : '💎'}
                                        </Text>
                                    </View>
                                )}
                            </View>
                            
                            <View style={styles.locationRow}>
                                <Ionicons name="location-sharp" size={16} color="rgba(255,255,255,0.9)" />
                                <Text style={styles.locationText}>{currentProfile.city}, {currentProfile.country} {countryFlag}</Text>
                            </View>

                            {/* Quick Info Pills */}
                            <View style={styles.quickInfo}>
                                {currentProfile.religion && (
                                    <View style={styles.infoPill}>
                                        <Text style={styles.pillText}>🕌 {currentProfile.religion}</Text>
                                    </View>
                                )}
                                {currentProfile.marital_status && (
                                    <View style={styles.infoPill}>
                                        <Text style={styles.pillText}>💍 {currentProfile.marital_status}</Text>
                                    </View>
                                )}
                                {currentProfile.height && (
                                    <View style={styles.infoPill}>
                                        <Text style={styles.pillText}>📏 {currentProfile.height}cm</Text>
                                    </View>
                                )}
                            </View>

                            {/* Swipe Up Hint */}
                            <View style={styles.swipeHint}>
                                <Ionicons name="chevron-up" size={20} color="rgba(255,255,255,0.6)" />
                                <Text style={styles.hintText}>اسحب للأعلى لعرض الملف</Text>
                            </View>
                        </View>
                    </TouchableOpacity>

                    {/* Action Buttons - Inside the card */}
                    <View style={styles.actionButtons}>
                        <TouchableOpacity style={styles.actionBtn} onPress={swipeLeft}>
                            <View style={[styles.btnCircle, styles.passCircle]}>
                                <Ionicons name="close" size={35} color="#FF4458" />
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.actionBtn} onPress={swipeRight}>
                            <View style={[styles.btnCircle, styles.likeCircle]}>
                                <Ionicons name="heart" size={32} color="#4CD964" />
                            </View>
                        </TouchableOpacity>
                    </View>
                </LinearGradient>
            </Animated.View>

            {/* Full Image Modal */}
            <Modal visible={showFullImage} transparent animationType="fade">
                <View style={styles.fullImageModal}>
                    <TouchableOpacity style={styles.closeFullImage} onPress={() => setShowFullImage(false)}>
                        <Ionicons name="close-circle" size={40} color="#fff" />
                    </TouchableOpacity>
                    <Image
                        source={{ uri: currentProfile.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentProfile.name)}&size=800&background=random` }}
                        style={styles.fullImageView}
                        resizeMode="contain"
                    />
                </View>
            </Modal>

            {/* Filter Modal */}
            <FilterModal
                visible={showFilters}
                onClose={() => setShowFilters(false)}
                filters={user?.preferences || { age_min: 18, age_max: 50, preferred_religions: [], preferred_sects: [], preferred_countries: [], preferred_nationalities: [] }}
                onApply={(filters) => {
                    setShowFilters(false);
                }}
            />

            {/* Match Popup */}
            <MatchModal
                visible={!!match}
                matchedUser={match}
                currentUser={user}
                onClose={clearMatch}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 15,
        color: theme.colors.textSecondary,
        fontSize: 16,
    },
    fullCard: {
        flex: 1,
        position: 'relative',
    },
    imageContainer: {
        flex: 1,
    },
    fullImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    topBar: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
    },
    topBarContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 10,
    },
    logoText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 5,
    },
    filterIconBtn: {
        padding: 10,
        backgroundColor: 'rgba(0,0,0,0.3)',
        borderRadius: 25,
    },
    overlayLabel: {
        position: 'absolute',
        top: 100,
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderWidth: 4,
        borderRadius: 10,
        zIndex: 50,
    },
    likeLabel: {
        right: 30,
        borderColor: '#4CD964',
        transform: [{ rotate: '15deg' }],
    },
    nopeLabel: {
        left: 30,
        borderColor: '#FF4458',
        transform: [{ rotate: '-15deg' }],
    },
    likeText: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#4CD964',
    },
    nopeText: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#FF4458',
    },
    bottomGradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingTop: 100,
        paddingBottom: 100, // Space for tab bar
        paddingHorizontal: 20,
    },
    userInfoSection: {
        marginBottom: 20,
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    userName: {
        fontSize: 34,
        fontWeight: 'bold',
        color: '#fff',
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 5,
    },
    verifiedBadge: {
        backgroundColor: 'rgba(255,215,0,0.3)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 10,
    },
    verifiedText: {
        fontSize: 18,
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        marginTop: 5,
    },
    locationText: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.9)',
    },
    quickInfo: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: 12,
    },
    infoPill: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    pillText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '500',
    },
    swipeHint: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 5,
        marginTop: 15,
    },
    hintText: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: 13,
    },
    actionButtons: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 40,
    },
    actionBtn: {
        // wrapper
    },
    btnCircle: {
        width: 70,
        height: 70,
        borderRadius: 35,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 8,
    },
    passCircle: {
        borderWidth: 3,
        borderColor: '#FF4458',
    },
    likeCircle: {
        borderWidth: 3,
        borderColor: '#4CD964',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
        backgroundColor: '#f5f5f5',
    },
    emptyTitle: {
        fontSize: 26,
        fontWeight: 'bold',
        color: theme.colors.text,
        marginTop: 25,
    },
    emptySubtitle: {
        fontSize: 16,
        color: theme.colors.textSecondary,
        textAlign: 'center',
        marginTop: 10,
    },
    filterBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: theme.colors.primary,
        paddingHorizontal: 25,
        paddingVertical: 14,
        borderRadius: 30,
        marginTop: 30,
    },
    filterBtnText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    fullImageModal: {
        flex: 1,
        backgroundColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
    },
    closeFullImage: {
        position: 'absolute',
        top: 50,
        right: 20,
        zIndex: 100,
    },
    fullImageView: {
        width: SCREEN_WIDTH,
        height: SCREEN_HEIGHT,
    },
});
