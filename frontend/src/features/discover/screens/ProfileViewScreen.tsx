import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, SafeAreaView, Dimensions, Alert, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { theme } from '../../../shared/theme/theme';
import { COUNTRIES, INTERESTS_DATA, HEALTH_STATUS_DATA, SKIN_TONE_DATA, PERSONALITY_TRAITS_DATA, GOOD_CHARACTER_DATA } from '../../../shared/types/user';
import { api } from '../../../shared/services/api';
import { useAuthStore } from '../../auth/store/authStore';
import { UserOptionsModal } from '../../../shared/components/UserOptionsModal';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const ProfileViewScreen = () => {
    const params = useLocalSearchParams();
    const { token } = useAuthStore();
    const [showOptionsModal, setShowOptionsModal] = useState(false);
    const [showFullImage, setShowFullImage] = useState(false);
    const [isFavorite, setIsFavorite] = useState(false);
    
    // Parse user data from params
    const user = params.user ? JSON.parse(params.user as string) : null;

    const handleAddFavorite = async () => {
        if (!user || !token) return;
        try {
            await api.post(`/favorites/add?token=${token}`, { user_id: user.id });
            setIsFavorite(true);
            Alert.alert('تم', 'تمت الإضافة للمفضلة ⭐');
        } catch (e) {
            Alert.alert('خطأ', 'فشل في الإضافة للمفضلة');
        }
    };

    const handleSendMessage = () => {
        if (!user) return;
        router.push({
            pathname: `/chat/${user.id}`,
            params: { user: JSON.stringify(user) }
        });
    };

    const handleLike = async () => {
        if (!user || !token) return;
        try {
            await api.post(`/discover/swipe?token=${token}`, { target_user_id: user.id, action: 'like' });
            Alert.alert('تم', 'تم الإعجاب ❤️');
            router.back();
        } catch (e) {
            console.log('Error liking', e);
        }
    };

    if (!user) {
        return (
            <SafeAreaView style={styles.container}>
                <Text>User not found</Text>
            </SafeAreaView>
        );
    }

    const countryFlag = COUNTRIES.find(c => c.name === user.country)?.flag || '🌍';
    const nationalityFlag = COUNTRIES.find(c => c.name === user.nationality)?.flag || '🌍';
    const healthIcon = HEALTH_STATUS_DATA.find(h => h.value === user.health_status)?.icon || '💪';
    const skinIcon = SKIN_TONE_DATA.find(s => s.value === user.skin_tone)?.icon || '👤';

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
            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Profile Header with Photo */}
                <TouchableOpacity 
                    style={styles.photoContainer}
                    onPress={() => setShowFullImage(true)}
                    activeOpacity={0.9}
                >
                    <Image
                        source={{ uri: user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&size=800&background=random` }}
                        style={styles.mainPhoto}
                    />
                    
                    {/* Back Button */}
                    <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={24} color="#fff" />
                    </TouchableOpacity>
                    
                    {/* Options Button */}
                    <TouchableOpacity style={styles.optionsBtn} onPress={() => setShowOptionsModal(true)}>
                        <Ionicons name="ellipsis-vertical" size={22} color="#fff" />
                    </TouchableOpacity>

                    <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} style={styles.gradient}>
                        <Text style={styles.userName}>{user.name}, {user.age}</Text>
                        <View style={styles.locationRow}>
                            <Ionicons name="location-sharp" size={16} color="#fff" />
                            <Text style={styles.locationText}>{user.city}, {user.country} {countryFlag}</Text>
                        </View>
                    </LinearGradient>
                </TouchableOpacity>

                {/* Action Row */}
                <View style={styles.actionRow}>
                    <TouchableOpacity style={styles.actionRowBtn} onPress={handleAddFavorite}>
                        <Ionicons name={isFavorite ? "star" : "star-outline"} size={24} color={isFavorite ? "#FFD700" : theme.colors.primary} />
                        <Text style={styles.actionRowText}>مفضلة</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionRowBtn} onPress={handleSendMessage}>
                        <Ionicons name="chatbubble-outline" size={24} color={theme.colors.primary} />
                        <Text style={styles.actionRowText}>رسالة</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionRowBtn} onPress={handleLike}>
                        <Ionicons name="heart-outline" size={24} color="#FF4458" />
                        <Text style={styles.actionRowText}>إعجاب</Text>
                    </TouchableOpacity>
                </View>

                {/* Profile Details */}
                <View style={styles.profileDetails}>
                    {/* 1. About Me / Bio */}
                    {user.bio && (
                        <Section title="عني 📝">
                            <Text style={styles.bioText}>{user.bio}</Text>
                        </Section>
                    )}

                    {/* 2. Religion */}
                    <Section title="الدين 🕌">
                        <View style={styles.pillsContainer}>
                            {user.religion && <InfoPill icon="🕌" text={user.religion} />}
                            {user.sect && <InfoPill icon="📿" text={user.sect} />}
                            {user.practising_level && <InfoPill icon="🙏" text={user.practising_level} />}
                            {user.prayer_frequency && <InfoPill icon="🤲" text={user.prayer_frequency} />}
                        </View>
                    </Section>

                    {/* 3. Physical & Personal Info */}
                    <Section title="المعلومات الشخصية 📊">
                        <View style={styles.pillsContainer}>
                            {user.height && <InfoPill icon="📏" text={`${user.height} سم`} />}
                            {user.weight && <InfoPill icon="⚖️" text={`${user.weight} كجم`} />}
                            {user.skin_tone && <InfoPill icon={skinIcon} text={user.skin_tone} />}
                            {user.health_status && <InfoPill icon={healthIcon} text={user.health_status} />}
                            {user.marital_status && <InfoPill icon="💍" text={user.marital_status} />}
                            {user.has_children && <InfoPill icon="👶" text={user.has_children} />}
                            {user.nationality && <InfoPill icon={nationalityFlag} text={user.nationality} />}
                        </View>
                    </Section>

                    {/* 4. Lifestyle */}
                    <Section title="نمط الحياة 🌟">
                        <View style={styles.pillsContainer}>
                            {user.religious_commitment && <InfoPill icon="🕌" text={user.religious_commitment} />}
                            {user.education && <InfoPill icon="🎓" text={user.education} />}
                            {user.employment && <InfoPill icon="💼" text={user.employment} />}
                            {user.good_character && user.good_character.length > 0 && 
                                user.good_character.map((item: string) => {
                                    const charData = GOOD_CHARACTER_DATA.find(c => c.value === item);
                                    return <InfoPill key={item} icon={charData?.icon || "😇"} text={item} />;
                                })
                            }
                            {user.halal_food && <InfoPill icon="🍖" text={user.halal_food} />}
                            {user.smoking && <InfoPill icon={user.smoking === 'No' ? '🚭' : '🚬'} text={user.smoking === 'No' ? 'لا يدخن' : user.smoking === 'Yes' ? 'مدخن' : user.smoking} />}
                            {user.drinking && <InfoPill icon={user.drinking === 'No' ? '🚫' : '🍷'} text={user.drinking === 'No' ? 'لا يشرب' : user.drinking === 'Yes' ? 'يشرب' : user.drinking} />}
                            {user.hijab && <InfoPill icon="🧕" text={user.hijab} />}
                        </View>
                    </Section>

                    {/* 5. Personality Traits */}
                    {user.personality_traits && user.personality_traits.length > 0 && (
                        <Section title="الشخصية ✨">
                            <View style={styles.pillsContainer}>
                                {user.personality_traits.map((trait: string) => {
                                    const traitData = PERSONALITY_TRAITS_DATA.find(t => t.value === trait);
                                    return <InfoPill key={trait} icon={traitData?.icon || '✨'} text={trait} />;
                                })}
                            </View>
                        </Section>
                    )}

                    {/* 6. Interests */}
                    {user.interests && user.interests.length > 0 && (
                        <Section title="الاهتمامات 🎯">
                            <View style={styles.pillsContainer}>
                                {user.interests.map((interest: string) => {
                                    const interestData = INTERESTS_DATA.find(i => i.value === interest);
                                    return <InfoPill key={interest} icon={interestData?.icon || '⭐'} text={interest} />;
                                })}
                            </View>
                        </Section>
                    )}

                    {/* 7. Languages */}
                    {user.languages && user.languages.length > 0 && (
                        <Section title="اللغات 🗣️">
                            <View style={styles.pillsContainer}>
                                {user.languages.map((lang: string) => (
                                    <InfoPill key={lang} icon="🗣️" text={lang} />
                                ))}
                            </View>
                        </Section>
                    )}

                    <View style={{ height: 120 }} />
                </View>
            </ScrollView>

            {/* Bottom Actions */}
            <View style={styles.bottomActions}>
                <TouchableOpacity style={[styles.bottomBtn, styles.passBtn]} onPress={() => router.back()}>
                    <Ionicons name="close" size={30} color="#FF4458" />
                </TouchableOpacity>

                <TouchableOpacity style={[styles.bottomBtn, styles.favoriteBtn]} onPress={handleAddFavorite}>
                    <Ionicons name={isFavorite ? "star" : "star-outline"} size={26} color="#FFD700" />
                </TouchableOpacity>

                <TouchableOpacity style={[styles.bottomBtn, styles.messageBtn]} onPress={handleSendMessage}>
                    <Ionicons name="chatbubble" size={24} color={theme.colors.primary} />
                </TouchableOpacity>

                <TouchableOpacity style={[styles.bottomBtn, styles.likeBtn]} onPress={handleLike}>
                    <Ionicons name="heart" size={28} color="#4CD964" />
                </TouchableOpacity>
            </View>

            {/* Full Image Modal */}
            <Modal visible={showFullImage} transparent animationType="fade">
                <View style={styles.fullImageModal}>
                    <TouchableOpacity style={styles.closeFullImage} onPress={() => setShowFullImage(false)}>
                        <Ionicons name="close-circle" size={40} color="#fff" />
                    </TouchableOpacity>
                    <Image
                        source={{ uri: user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&size=800&background=random` }}
                        style={styles.fullImageView}
                        resizeMode="contain"
                    />
                </View>
            </Modal>

            {/* Options Modal */}
            <UserOptionsModal
                visible={showOptionsModal}
                onClose={() => setShowOptionsModal(false)}
                user={user}
                onBlock={() => router.back()}
                showChat={true}
                showFavorite={true}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    scrollView: { flex: 1 },
    
    // Photo
    photoContainer: { width: '100%', height: 400, position: 'relative' },
    mainPhoto: { width: '100%', height: '100%', resizeMode: 'cover' },
    backBtn: { 
        position: 'absolute', top: 50, left: 15, 
        backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 20, 
        width: 40, height: 40, justifyContent: 'center', alignItems: 'center' 
    },
    optionsBtn: { 
        position: 'absolute', top: 50, right: 15, 
        backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 20, 
        width: 40, height: 40, justifyContent: 'center', alignItems: 'center' 
    },
    gradient: { 
        position: 'absolute', bottom: 0, left: 0, right: 0, 
        padding: 20, paddingTop: 60 
    },
    userName: { fontSize: 28, fontWeight: 'bold', color: '#fff' },
    locationRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 5 },
    locationText: { fontSize: 16, color: 'rgba(255,255,255,0.9)' },
    
    // Action Row
    actionRow: { 
        flexDirection: 'row', justifyContent: 'space-around', 
        paddingVertical: 15, backgroundColor: '#fff',
        borderBottomWidth: 1, borderBottomColor: '#eee'
    },
    actionRowBtn: { alignItems: 'center', gap: 5 },
    actionRowText: { fontSize: 12, color: theme.colors.textSecondary },
    
    // Profile Details
    profileDetails: { padding: 15 },
    section: { marginBottom: 20 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: theme.colors.text, marginBottom: 12 },
    bioText: { fontSize: 16, color: theme.colors.textSecondary, lineHeight: 24 },
    pillsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    infoPill: { backgroundColor: theme.colors.primaryLight, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
    pillText: { fontSize: 14, color: theme.colors.primary, fontWeight: '500' },
    
    // Bottom Actions
    bottomActions: { 
        position: 'absolute', bottom: 0, left: 0, right: 0,
        flexDirection: 'row', justifyContent: 'center', gap: 15,
        paddingVertical: 15, paddingBottom: 30,
        backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee'
    },
    bottomBtn: {
        width: 55, height: 55, borderRadius: 30, justifyContent: 'center', alignItems: 'center',
        backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15, shadowRadius: 6, elevation: 5, borderWidth: 2
    },
    passBtn: { borderColor: '#FF4458' },
    favoriteBtn: { borderColor: '#FFD700' },
    messageBtn: { borderColor: theme.colors.primary },
    likeBtn: { borderColor: '#4CD964' },
    
    // Full Image Modal
    fullImageModal: { flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
    closeFullImage: { position: 'absolute', top: 50, right: 20, zIndex: 100 },
    fullImageView: { width: SCREEN_WIDTH, height: SCREEN_HEIGHT },
});
