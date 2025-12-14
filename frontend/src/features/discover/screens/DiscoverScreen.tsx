import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, Image, TouchableOpacity, SafeAreaView, Animated, PanResponder, ActivityIndicator, ScrollView } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../../../shared/theme/theme';
import { useAuthStore } from '../../auth/store/authStore';
import { useDiscoverStore } from '../store/discoverStore';
import { FilterModal } from '../components/FilterModal';
import { MatchModal } from '../components/MatchModal';
import { COUNTRIES, INTERESTS_DATA, SKIN_TONE_DATA, HEALTH_STATUS_DATA, PERSONALITY_TRAITS_DATA, SMOKING_DATA, DRINKING_DATA, HALAL_FOOD_DATA, HIJAB_DATA, RELIGIOUS_COMMITMENT_DATA } from '../../../shared/types/user';
import { router } from 'expo-router';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SWIPE_THRESHOLD = 120;

export const DiscoverScreen = () => {
    const { user } = useAuthStore();
    const { recommendations, loading, fetchRecommendations, swipe, match, clearMatch } = useDiscoverStore();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [showFilters, setShowFilters] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);

    const position = useRef(new Animated.ValueXY()).current;
    const scrollY = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        fetchRecommendations();
    }, []);

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => false,
            onMoveShouldSetPanResponder: (_, gesture) => {
                // Only respond to horizontal swipes when not expanded
                if (!isExpanded && Math.abs(gesture.dx) > 15 && Math.abs(gesture.dy) < 30) {
                    return true;
                }
                return false;
            },
            onPanResponderMove: (_, gesture) => {
                position.setValue({ x: gesture.dx, y: 0 });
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
        setIsExpanded(false);
    };

    const currentProfile = recommendations && recommendations.length > currentIndex ? recommendations[currentIndex] : null;
    const cardRotate = position.x.interpolate({ inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2], outputRange: ['-8deg', '0deg', '8deg'] });
    const likeOpacity = position.x.interpolate({ inputRange: [0, SWIPE_THRESHOLD], outputRange: [0, 1] });
    const nopeOpacity = position.x.interpolate({ inputRange: [-SWIPE_THRESHOLD, 0], outputRange: [1, 0] });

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
    const nationalityFlag = COUNTRIES.find(c => c.name === currentProfile.nationality)?.flag || '';
    const skinIcon = SKIN_TONE_DATA.find(s => s.value === currentProfile.skin_tone)?.icon || '';
    const healthIcon = HEALTH_STATUS_DATA.find(h => h.value === currentProfile.health_status)?.icon || '';

    const InfoPill = ({ icon, text }: { icon: string; text: string }) => (
        <View style={styles.infoPill}>
            <Text style={styles.pillText}>{icon} {text}</Text>
        </View>
    );

    const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>{title}</Text>
            {children}
        </View>
    );

    return (
        <View style={styles.container}>
            {/* Header */}
            <SafeAreaView style={styles.header}>
                <Text style={styles.logoText}>HalalVoice</Text>
                <TouchableOpacity onPress={() => setShowFilters(true)} style={styles.filterIconBtn}>
                    <Ionicons name="options" size={24} color={theme.colors.primary} />
                </TouchableOpacity>
            </SafeAreaView>

            {/* Card */}
            <Animated.View
                style={[
                    styles.card,
                    !isExpanded && { transform: [{ translateX: position.x }, { rotate: cardRotate }] }
                ]}
                {...(!isExpanded ? panResponder.panHandlers : {})}
            >
                <ScrollView 
                    style={styles.scrollView}
                    showsVerticalScrollIndicator={false}
                    bounces={true}
                    onScroll={(e) => {
                        if (e.nativeEvent.contentOffset.y > 50 && !isExpanded) {
                            setIsExpanded(true);
                        }
                    }}
                    scrollEventThrottle={16}
                >
                    {/* Main Photo */}
                    <View style={styles.photoContainer}>
                        <Image
                            source={{ uri: currentProfile.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentProfile.name)}&size=800&background=random` }}
                            style={styles.mainPhoto}
                        />
                        
                        {/* LIKE/NOPE Overlays */}
                        {!isExpanded && (
                            <>
                                <Animated.View style={[styles.overlayLabel, styles.likeLabel, { opacity: likeOpacity }]}>
                                    <Text style={styles.likeText}>LIKE</Text>
                                </Animated.View>
                                <Animated.View style={[styles.overlayLabel, styles.nopeLabel, { opacity: nopeOpacity }]}>
                                    <Text style={styles.nopeText}>NOPE</Text>
                                </Animated.View>
                            </>
                        )}

                        {/* Gradient & Basic Info */}
                        <LinearGradient
                            colors={['transparent', 'rgba(0,0,0,0.8)']}
                            style={styles.photoGradient}
                        >
                            <Text style={styles.userName}>{currentProfile.name}, {currentProfile.age}</Text>
                            <View style={styles.locationRow}>
                                <Ionicons name="location-sharp" size={16} color="#fff" />
                                <Text style={styles.locationText}>{currentProfile.city}, {currentProfile.country} {countryFlag}</Text>
                            </View>
                            
                            {/* Scroll hint */}
                            <View style={styles.scrollHint}>
                                <Ionicons name="chevron-down" size={24} color="rgba(255,255,255,0.8)" />
                                <Text style={styles.hintText}>اسحب للأسفل لرؤية المزيد</Text>
                            </View>
                        </LinearGradient>
                    </View>

                    {/* Profile Details */}
                    <View style={styles.profileDetails}>
                        {/* 1. About Me / Bio */}
                        {currentProfile.bio && (
                            <Section title="عني 📝">
                                <Text style={styles.bioText}>{currentProfile.bio}</Text>
                            </Section>
                        )}

                        {/* 2. Religion */}
                        <Section title="الدين 🕌">
                            <View style={styles.pillsContainer}>
                                {currentProfile.religion && <InfoPill icon="🕌" text={currentProfile.religion} />}
                                {currentProfile.sect && <InfoPill icon="📿" text={currentProfile.sect} />}
                                {currentProfile.practising_level && <InfoPill icon="🙏" text={currentProfile.practising_level} />}
                                {currentProfile.prayer_frequency && <InfoPill icon="🤲" text={currentProfile.prayer_frequency} />}
                            </View>
                        </Section>

                        {/* 3. Physical & Personal Info */}
                        <Section title="المعلومات الشخصية 📊">
                            <View style={styles.pillsContainer}>
                                {currentProfile.height && <InfoPill icon="📏" text={`${currentProfile.height} سم`} />}
                                {currentProfile.weight && <InfoPill icon="⚖️" text={`${currentProfile.weight} كجم`} />}
                                {currentProfile.skin_tone && <InfoPill icon={skinIcon} text={currentProfile.skin_tone} />}
                                {currentProfile.health_status && <InfoPill icon={healthIcon} text={currentProfile.health_status} />}
                                {currentProfile.marital_status && <InfoPill icon="💍" text={currentProfile.marital_status} />}
                                {currentProfile.has_children && <InfoPill icon="👶" text={currentProfile.has_children} />}
                                {currentProfile.nationality && <InfoPill icon={nationalityFlag} text={currentProfile.nationality} />}
                            </View>
                        </Section>

                        {/* 4. Lifestyle */}
                        <Section title="نمط الحياة 🌟">
                            <View style={styles.pillsContainer}>
                                {currentProfile.religious_commitment && <InfoPill icon="🕌" text={currentProfile.religious_commitment} />}
                                {currentProfile.education && <InfoPill icon="🎓" text={currentProfile.education} />}
                                {currentProfile.employment && <InfoPill icon="💼" text={currentProfile.employment} />}
                                {currentProfile.personality && <InfoPill icon="🧠" text={currentProfile.personality} />}
                                {currentProfile.halal_food && <InfoPill icon="🍖" text={currentProfile.halal_food} />}
                                {currentProfile.smoking && <InfoPill icon={currentProfile.smoking === 'No' ? '🚭' : '🚬'} text={currentProfile.smoking === 'No' ? 'لا يدخن' : 'مدخن'} />}
                                {currentProfile.drinking && <InfoPill icon={currentProfile.drinking === 'No' ? '🚫' : '🍷'} text={currentProfile.drinking === 'No' ? 'لا يشرب' : 'يشرب'} />}
                                {currentProfile.hijab && <InfoPill icon="🧕" text={currentProfile.hijab} />}
                            </View>
                        </Section>

                        {/* 5. Personality Traits */}
                        {currentProfile.personality_traits && currentProfile.personality_traits.length > 0 && (
                            <Section title="الشخصية ✨">
                                <View style={styles.pillsContainer}>
                                    {currentProfile.personality_traits.map((trait: string) => {
                                        const traitData = PERSONALITY_TRAITS_DATA.find(t => t.value === trait);
                                        return <InfoPill key={trait} icon={traitData?.icon || '✨'} text={trait} />;
                                    })}
                                </View>
                            </Section>
                        )}

                        {/* 6. Interests */}
                        {currentProfile.interests && currentProfile.interests.length > 0 && (
                            <Section title="الاهتمامات 🎯">
                                <View style={styles.pillsContainer}>
                                    {currentProfile.interests.map((interest: string) => {
                                        const interestData = INTERESTS_DATA.find(i => i.value === interest);
                                        return <InfoPill key={interest} icon={interestData?.icon || '⭐'} text={interest} />;
                                    })}
                                </View>
                            </Section>
                        )}

                        {/* 7. Languages */}
                        {currentProfile.languages && currentProfile.languages.length > 0 && (
                            <Section title="اللغات 🗣️">
                                <View style={styles.pillsContainer}>
                                    {currentProfile.languages.map((lang: string) => (
                                        <InfoPill key={lang} icon="🗣️" text={lang} />
                                    ))}
                                </View>
                            </Section>
                        )}

                        <View style={{ height: 150 }} />
                    </View>
                </ScrollView>
            </Animated.View>

            {/* Action Buttons - Fixed at bottom */}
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
        backgroundColor: '#f5f5f5',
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
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 10,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    logoText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: theme.colors.primary,
    },
    filterIconBtn: {
        padding: 8,
    },
    card: {
        flex: 1,
        margin: 10,
        marginBottom: 90,
        borderRadius: 20,
        backgroundColor: '#fff',
        overflow: 'hidden',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
    },
    scrollView: {
        flex: 1,
    },
    photoContainer: {
        width: '100%',
        height: SCREEN_HEIGHT * 0.55,
        position: 'relative',
    },
    mainPhoto: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    photoGradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 20,
        paddingTop: 60,
    },
    userName: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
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
    scrollHint: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 15,
        gap: 5,
    },
    hintText: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 14,
    },
    overlayLabel: {
        position: 'absolute',
        top: 50,
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderWidth: 4,
        borderRadius: 10,
        zIndex: 50,
    },
    likeLabel: {
        right: 20,
        borderColor: '#4CD964',
        transform: [{ rotate: '15deg' }],
    },
    nopeLabel: {
        left: 20,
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
    profileDetails: {
        padding: 15,
    },
    section: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: theme.colors.text,
        marginBottom: 12,
    },
    bioText: {
        fontSize: 16,
        color: theme.colors.textSecondary,
        lineHeight: 24,
    },
    pillsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    infoPill: {
        backgroundColor: theme.colors.primaryLight,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
    },
    pillText: {
        fontSize: 14,
        color: theme.colors.primary,
        fontWeight: '500',
    },
    actionButtons: {
        position: 'absolute',
        bottom: 15,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 40,
    },
    actionBtn: {},
    btnCircle: {
        width: 70,
        height: 70,
        borderRadius: 35,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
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
});
