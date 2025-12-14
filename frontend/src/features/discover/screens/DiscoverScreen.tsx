import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, Image, TouchableOpacity, SafeAreaView, Animated, PanResponder, ActivityIndicator, ScrollView, Modal, Alert } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../../../shared/theme/theme';
import { useAuthStore } from '../../auth/store/authStore';
import { useDiscoverStore } from '../store/discoverStore';
import { FilterModal } from '../components/FilterModal';
import { MatchModal } from '../components/MatchModal';
import { COUNTRIES, INTERESTS_DATA, SKIN_TONE_DATA, HEALTH_STATUS_DATA, PERSONALITY_TRAITS_DATA, GOOD_CHARACTER_DATA } from '../../../shared/types/user';
import { router } from 'expo-router';
import { api } from '../../../shared/services/api';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SWIPE_THRESHOLD = 100;

export const DiscoverScreen = () => {
    const { user, token } = useAuthStore();
    const { recommendations, loading, fetchRecommendations, swipe, match, clearMatch } = useDiscoverStore();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [showFilters, setShowFilters] = useState(false);
    const [showFullImage, setShowFullImage] = useState(false);
    const [showProfile, setShowProfile] = useState(false);
    const [isFavorite, setIsFavorite] = useState(false);

    const position = useRef(new Animated.ValueXY()).current;

    useEffect(() => {
        fetchRecommendations();
    }, []);

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => false,
            onMoveShouldSetPanResponder: (_, gesture) => {
                if (showProfile) return false;
                return Math.abs(gesture.dx) > 20 && Math.abs(gesture.dy) < 50;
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
        setShowProfile(false);
        setIsFavorite(false);
    };

    const handleAddToFavorites = async () => {
        const profile = recommendations[currentIndex];
        console.log('handleAddToFavorites called', profile?.id, token ? 'has token' : 'no token');
        if (!profile || !token) {
            console.log('Missing profile or token');
            return;
        }
        
        if (isFavorite) {
            // Remove from favorites
            try {
                console.log('Removing from favorites...');
                const response = await api.post(`/favorites/remove?token=${token}`, { user_id: profile.id });
                console.log('Remove favorite response:', response.data);
                setIsFavorite(false);
                Alert.alert('تم', 'تمت الإزالة من المفضلة');
            } catch (e: any) {
                console.log('Error removing from favorites', e?.response?.data || e.message);
                Alert.alert('خطأ', 'فشل في الإزالة من المفضلة');
            }
        } else {
            // Add to favorites
            try {
                console.log('Adding to favorites...');
                const response = await api.post(`/favorites/add?token=${token}`, { user_id: profile.id });
                console.log('Add favorite response:', response.data);
                setIsFavorite(true);
                Alert.alert('تم ✨', 'تمت الإضافة للمفضلة');
            } catch (e: any) {
                console.log('Error adding to favorites', e?.response?.data || e.message);
                Alert.alert('خطأ', 'فشل في الإضافة للمفضلة');
            }
        }
    };

    const handleStartChat = () => {
        const profile = recommendations[currentIndex];
        if (profile) {
            router.push({
                pathname: `/chat/${profile.id}`,
                params: { user: JSON.stringify(profile) }
            });
        }
    };

    const currentProfile = recommendations && recommendations.length > currentIndex ? recommendations[currentIndex] : null;
    const cardRotate = position.x.interpolate({ inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2], outputRange: ['-5deg', '0deg', '5deg'] });
    const likeOpacity = position.x.interpolate({ inputRange: [0, SWIPE_THRESHOLD], outputRange: [0, 1] });
    const nopeOpacity = position.x.interpolate({ inputRange: [-SWIPE_THRESHOLD, 0], outputRange: [1, 0] });

    if (loading && recommendations.length === 0) {
        return (
            <View style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                    <Text style={styles.loadingText}>جاري البحث...</Text>
                </View>
            </View>
        );
    }

    if (!currentProfile) {
        return (
            <View style={styles.container}>
                <View style={styles.emptyContainer}>
                    <MaterialCommunityIcons name="cards-heart-outline" size={100} color={theme.colors.textLight} />
                    <Text style={styles.emptyTitle}>لا يوجد ملفات</Text>
                    <Text style={styles.emptySubtitle}>عدّل الفلاتر أو عد لاحقاً</Text>
                    <TouchableOpacity style={styles.emptyFilterBtn} onPress={() => setShowFilters(true)}>
                        <Ionicons name="options" size={20} color="#fff" />
                        <Text style={styles.emptyFilterBtnText}>تعديل الفلاتر</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    const countryFlag = COUNTRIES.find(c => c.name === currentProfile.country)?.flag || '🌍';
    const nationalityFlag = COUNTRIES.find(c => c.name === currentProfile.nationality)?.flag || '';
    const skinIcon = SKIN_TONE_DATA.find(s => s.value === currentProfile.skin_tone)?.icon || '👤';
    const healthIcon = HEALTH_STATUS_DATA.find(h => h.value === currentProfile.health_status)?.icon || '💪';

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
            {/* Full Screen Card */}
            <Animated.View
                style={[styles.fullCard, { transform: [{ translateX: position.x }, { rotate: cardRotate }] }]}
                {...panResponder.panHandlers}
            >
                {!showProfile ? (
                    // Main Image View
                    <View style={styles.imageContainer}>
                        <TouchableOpacity 
                            style={styles.fullImageTouchable} 
                            activeOpacity={1}
                            onPress={() => setShowFullImage(true)}
                        >
                            <Image
                                source={{ uri: currentProfile.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentProfile.name)}&size=800&background=random` }}
                                style={styles.fullImage}
                            />
                        </TouchableOpacity>

                        {/* LIKE/NOPE Overlays */}
                        <Animated.View style={[styles.overlayLabel, styles.likeLabel, { opacity: likeOpacity }]}>
                            <Text style={styles.likeText}>LIKE ❤️</Text>
                        </Animated.View>
                        <Animated.View style={[styles.overlayLabel, styles.nopeLabel, { opacity: nopeOpacity }]}>
                            <Text style={styles.nopeText}>NOPE ✖️</Text>
                        </Animated.View>

                        {/* Filter Button - Inside Image */}
                        <TouchableOpacity style={styles.filterBtn} onPress={() => setShowFilters(true)}>
                            <Ionicons name="options" size={24} color="#fff" />
                        </TouchableOpacity>

                        {/* Gradient & Info at Bottom */}
                        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.85)']} style={styles.gradient}>
                            <View style={styles.profileInfo}>
                                <View style={styles.nameRow}>
                                    <Text style={styles.userName}>{currentProfile.name}, {currentProfile.age}</Text>
                                    <View style={styles.activeIndicator}>
                                        <View style={styles.activeDot} />
                                        <Text style={styles.activeText}>نشط</Text>
                                    </View>
                                </View>
                                <View style={styles.locationRow}>
                                    <Ionicons name="location-sharp" size={16} color="#fff" />
                                    <Text style={styles.locationText}>{currentProfile.city}, {currentProfile.country} {countryFlag}</Text>
                                </View>
                                
                                {/* Quick Tags - المزيد من المعلومات */}
                                <View style={styles.quickTags}>
                                    {currentProfile.religion && (
                                        <View style={styles.quickTag}>
                                            <Text style={styles.quickTagText}>🕌 {currentProfile.religion}</Text>
                                        </View>
                                    )}
                                    {currentProfile.marital_status && (
                                        <View style={styles.quickTag}>
                                            <Text style={styles.quickTagText}>💍 {currentProfile.marital_status}</Text>
                                        </View>
                                    )}
                                    {currentProfile.height && (
                                        <View style={styles.quickTag}>
                                            <Text style={styles.quickTagText}>📏 {currentProfile.height} سم</Text>
                                        </View>
                                    )}
                                    {currentProfile.weight && (
                                        <View style={styles.quickTag}>
                                            <Text style={styles.quickTagText}>⚖️ {currentProfile.weight} كجم</Text>
                                        </View>
                                    )}
                                    {currentProfile.skin_tone && (
                                        <View style={styles.quickTag}>
                                            <Text style={styles.quickTagText}>{skinIcon} {currentProfile.skin_tone}</Text>
                                        </View>
                                    )}
                                    {currentProfile.nationality && (
                                        <View style={styles.quickTag}>
                                            <Text style={styles.quickTagText}>{nationalityFlag} {currentProfile.nationality}</Text>
                                        </View>
                                    )}
                                </View>
                            </View>

                            {/* Action Buttons - Inside Image */}
                            <View style={styles.actionButtons}>
                                <TouchableOpacity style={[styles.actionBtn, styles.passBtn]} onPress={swipeLeft}>
                                    <Ionicons name="close" size={35} color="#FF4458" />
                                </TouchableOpacity>

                                <TouchableOpacity style={styles.profileUpBtn} onPress={() => setShowProfile(true)}>
                                    <Ionicons name="chevron-up" size={24} color="#fff" />
                                </TouchableOpacity>

                                <TouchableOpacity style={[styles.actionBtn, styles.likeBtn]} onPress={swipeRight}>
                                    <Ionicons name="heart" size={32} color="#4CD964" />
                                </TouchableOpacity>
                            </View>
                        </LinearGradient>
                    </View>
                ) : (
                    // Profile Details View
                    <ScrollView style={styles.profileScrollView} showsVerticalScrollIndicator={false}>
                        {/* Profile Header with Photo */}
                        <TouchableOpacity 
                            style={styles.profilePhotoContainer}
                            onPress={() => setShowFullImage(true)}
                        >
                            <Image
                                source={{ uri: currentProfile.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentProfile.name)}&size=800&background=random` }}
                                style={styles.profilePhoto}
                            />
                            <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} style={styles.profilePhotoGradient}>
                                <Text style={styles.profileName}>{currentProfile.name}, {currentProfile.age}</Text>
                                <View style={styles.locationRow}>
                                    <Ionicons name="location-sharp" size={14} color="#fff" />
                                    <Text style={styles.profileLocation}>{currentProfile.city}, {currentProfile.country} {countryFlag}</Text>
                                </View>
                            </LinearGradient>
                        </TouchableOpacity>

                        {/* Action Row - Favorite, Message, Close */}
                        <View style={styles.profileActionRow}>
                            <TouchableOpacity style={styles.profileActionBtn} onPress={handleAddToFavorites}>
                                <Ionicons name={isFavorite ? "star" : "star-outline"} size={24} color={isFavorite ? "#FFD700" : theme.colors.primary} />
                                <Text style={styles.profileActionText}>مفضلة</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.profileActionBtn} onPress={handleStartChat}>
                                <Ionicons name="chatbubble-outline" size={24} color={theme.colors.primary} />
                                <Text style={styles.profileActionText}>رسالة</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.profileActionBtn} onPress={() => setShowProfile(false)}>
                                <Ionicons name="chevron-down" size={24} color={theme.colors.primary} />
                                <Text style={styles.profileActionText}>إغلاق</Text>
                            </TouchableOpacity>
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
                                    {currentProfile.nationality && <InfoPill icon={nationalityFlag || '🌍'} text={currentProfile.nationality} />}
                                </View>
                            </Section>

                            {/* 4. Lifestyle */}
                            <Section title="نمط الحياة 🌟">
                                <View style={styles.pillsContainer}>
                                    {currentProfile.religious_commitment && <InfoPill icon="🕌" text={currentProfile.religious_commitment} />}
                                    {currentProfile.education && <InfoPill icon="🎓" text={currentProfile.education} />}
                                    {currentProfile.employment && <InfoPill icon="💼" text={currentProfile.employment} />}
                                    {currentProfile.good_character && currentProfile.good_character.length > 0 && 
                                        currentProfile.good_character.map((item: string) => {
                                            const charData = GOOD_CHARACTER_DATA.find(c => c.value === item);
                                            return <InfoPill key={item} icon={charData?.icon || "😇"} text={item} />;
                                        })
                                    }
                                    {currentProfile.halal_food && <InfoPill icon="🍖" text={currentProfile.halal_food} />}
                                    {currentProfile.smoking && <InfoPill icon={currentProfile.smoking === 'No' ? '🚭' : '🚬'} text={currentProfile.smoking === 'No' ? 'لا يدخن' : currentProfile.smoking === 'Yes' ? 'مدخن' : currentProfile.smoking} />}
                                    {currentProfile.drinking && <InfoPill icon={currentProfile.drinking === 'No' ? '🚫' : '🍷'} text={currentProfile.drinking === 'No' ? 'لا يشرب' : currentProfile.drinking === 'Yes' ? 'يشرب' : currentProfile.drinking} />}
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

                            {/* Action Buttons at Bottom of Profile */}
                            <View style={styles.bottomActions}>
                                <TouchableOpacity style={[styles.bottomActionBtn, styles.bottomPassBtn]} onPress={swipeLeft}>
                                    <Ionicons name="close" size={30} color="#FF4458" />
                                    <Text style={styles.bottomActionText}>تمرير</Text>
                                </TouchableOpacity>

                                <TouchableOpacity style={[styles.bottomActionBtn, styles.bottomLikeBtn]} onPress={swipeRight}>
                                    <Ionicons name="heart" size={28} color="#4CD964" />
                                    <Text style={styles.bottomActionText}>إعجاب</Text>
                                </TouchableOpacity>
                            </View>

                            <View style={{ height: 100 }} />
                        </View>
                    </ScrollView>
                )}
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
                onApply={(filters) => setShowFilters(false)}
            />

            {/* Match Popup */}
            <MatchModal visible={!!match} matchedUser={match} currentUser={user} onClose={clearMatch} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    loadingText: { marginTop: 15, color: '#fff', fontSize: 16 },
    
    // Full Screen Card
    fullCard: { flex: 1 },
    imageContainer: { flex: 1, position: 'relative' },
    fullImageTouchable: { flex: 1 },
    fullImage: { width: '100%', height: '100%', resizeMode: 'cover' },
    
    // Filter Button
    filterBtn: { 
        position: 'absolute', top: 50, right: 15, 
        backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 25, 
        width: 45, height: 45, justifyContent: 'center', alignItems: 'center' 
    },
    
    // Gradient & Info
    gradient: { 
        position: 'absolute', bottom: 0, left: 0, right: 0, 
        paddingHorizontal: 20, paddingBottom: 25, paddingTop: 120 
    },
    profileInfo: { marginBottom: 20 },
    nameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    userName: { fontSize: 32, fontWeight: 'bold', color: '#fff' },
    activeIndicator: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(76,217,100,0.3)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 15 },
    activeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#4CD964' },
    activeText: { color: '#4CD964', fontSize: 12, fontWeight: '600' },
    locationRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 5 },
    locationText: { fontSize: 16, color: 'rgba(255,255,255,0.9)' },
    quickTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
    quickTag: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
    quickTagText: { color: '#fff', fontSize: 13, fontWeight: '500' },
    
    // Action Buttons - Inside Image
    actionButtons: { 
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        paddingHorizontal: 10
    },
    actionBtn: {
        width: 65, height: 65, borderRadius: 35, justifyContent: 'center', alignItems: 'center',
        backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3, shadowRadius: 8, elevation: 8,
    },
    passBtn: { borderWidth: 3, borderColor: '#FF4458' },
    likeBtn: { borderWidth: 3, borderColor: '#4CD964' },
    profileUpBtn: { 
        backgroundColor: 'rgba(255,255,255,0.3)', 
        paddingHorizontal: 30, paddingVertical: 10, borderRadius: 25 
    },
    
    // Overlays
    overlayLabel: { position: 'absolute', top: 100, paddingHorizontal: 20, paddingVertical: 10, borderWidth: 4, borderRadius: 10, zIndex: 50 },
    likeLabel: { right: 30, borderColor: '#4CD964', transform: [{ rotate: '15deg' }] },
    nopeLabel: { left: 30, borderColor: '#FF4458', transform: [{ rotate: '-15deg' }] },
    likeText: { fontSize: 32, fontWeight: 'bold', color: '#4CD964' },
    nopeText: { fontSize: 32, fontWeight: 'bold', color: '#FF4458' },
    
    // Profile Details View
    profileScrollView: { flex: 1, backgroundColor: '#fff' },
    profilePhotoContainer: { width: '100%', height: 350, position: 'relative' },
    profilePhoto: { width: '100%', height: '100%', resizeMode: 'cover' },
    profilePhotoGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, paddingTop: 60 },
    profileName: { fontSize: 28, fontWeight: 'bold', color: '#fff' },
    profileLocation: { fontSize: 14, color: 'rgba(255,255,255,0.9)' },
    
    // Profile Action Row
    profileActionRow: { 
        flexDirection: 'row', justifyContent: 'space-around', 
        paddingVertical: 15, backgroundColor: '#fff',
        borderBottomWidth: 1, borderBottomColor: '#eee'
    },
    profileActionBtn: { alignItems: 'center', gap: 5, padding: 15, minWidth: 80 },
    profileActionText: { fontSize: 12, color: theme.colors.textSecondary },
    
    profileDetails: { padding: 15, backgroundColor: '#fff' },
    section: { marginBottom: 20 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: theme.colors.text, marginBottom: 12 },
    bioText: { fontSize: 16, color: theme.colors.textSecondary, lineHeight: 24 },
    pillsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    infoPill: { backgroundColor: theme.colors.primaryLight, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
    pillText: { fontSize: 14, color: theme.colors.primary, fontWeight: '500' },
    
    // Bottom Actions in Profile
    bottomActions: { 
        flexDirection: 'row', justifyContent: 'center', gap: 30, 
        marginTop: 25, paddingVertical: 20 
    },
    bottomActionBtn: { 
        alignItems: 'center', gap: 8, paddingHorizontal: 30, paddingVertical: 15,
        borderRadius: 30, borderWidth: 2
    },
    bottomPassBtn: { borderColor: '#FF4458', backgroundColor: 'rgba(255,68,88,0.1)' },
    bottomLikeBtn: { borderColor: '#4CD964', backgroundColor: 'rgba(76,217,100,0.1)' },
    bottomActionText: { fontSize: 14, fontWeight: '600', color: theme.colors.text },
    
    // Empty State
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40, backgroundColor: '#fff' },
    emptyTitle: { fontSize: 26, fontWeight: 'bold', color: theme.colors.text, marginTop: 25 },
    emptySubtitle: { fontSize: 16, color: theme.colors.textSecondary, textAlign: 'center', marginTop: 10 },
    emptyFilterBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: theme.colors.primary, paddingHorizontal: 25, paddingVertical: 14, borderRadius: 30, marginTop: 30 },
    emptyFilterBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    
    // Full Image Modal
    fullImageModal: { flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
    closeFullImage: { position: 'absolute', top: 50, right: 20, zIndex: 100 },
    fullImageView: { width: SCREEN_WIDTH, height: SCREEN_HEIGHT },
});
