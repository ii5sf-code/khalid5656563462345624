import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, SafeAreaView, Dimensions, Alert, Modal } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { theme } from '../../../shared/theme/theme';
import { COUNTRIES, INTERESTS_DATA, HEALTH_STATUS_DATA, SKIN_TONE_DATA } from '../../../shared/types/user';
import { api } from '../../../shared/services/api';
import { useAuthStore } from '../../auth/store/authStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const ProfileViewScreen = () => {
    const params = useLocalSearchParams();
    const { token } = useAuthStore();
    const [showReportModal, setShowReportModal] = useState(false);
    
    // Parse user data from params
    const user = params.user ? JSON.parse(params.user as string) : null;

    const handleBlock = async () => {
        Alert.alert(
            "حظر المستخدم",
            `هل أنت متأكد من حظر ${user?.name}؟ لن تراه مرة أخرى.`,
            [
                { text: "إلغاء", style: "cancel" },
                {
                    text: "حظر",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await api.post(`/users/block/${user.id}?token=${token}`);
                            Alert.alert("تم", "تم حظر المستخدم بنجاح");
                            router.back();
                        } catch (e) {
                            Alert.alert("خطأ", "فشل في حظر المستخدم");
                        }
                    }
                }
            ]
        );
    };

    const handleReport = async (reason: string) => {
        try {
            await api.post(`/users/report?token=${token}`, {
                reported_user_id: user.id,
                reason: reason
            });
            setShowReportModal(false);
            Alert.alert("شكراً", "تم إرسال البلاغ وسيتم مراجعته");
        } catch (e) {
            Alert.alert("خطأ", "فشل في إرسال البلاغ");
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
    const nationalityFlag = COUNTRIES.find(c => c.name === user.nationality)?.flag || '';
    const healthIcon = HEALTH_STATUS_DATA.find(h => h.value === user.health_status)?.icon || '';
    const skinIcon = SKIN_TONE_DATA.find(s => s.value === user.skin_tone)?.icon || '';

    const InfoRow = ({ icon, label, value }: { icon: string; label: string; value: string }) => (
        <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>{icon}</Text>
            <View>
                <Text style={styles.infoLabel}>{label}</Text>
                <Text style={styles.infoValue}>{value}</Text>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Profile</Text>
                <TouchableOpacity 
                    style={styles.reportButton}
                    hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
                    activeOpacity={0.6}
                    onPress={() => {
                        console.log('Report button pressed');
                        Alert.alert(
                            "الخيارات",
                            `ماذا تريد أن تفعل مع ${user?.name}؟`,
                            [
                                { text: "إلغاء", style: "cancel" },
                                { 
                                    text: "🚫 حظر", 
                                    style: "destructive",
                                    onPress: handleBlock
                                },
                                { 
                                    text: "⚠️ إبلاغ", 
                                    onPress: () => setShowReportModal(true)
                                }
                            ]
                        );
                    }}
                >
                    <View style={styles.reportIconContainer}>
                        <Ionicons name="ellipsis-vertical" size={22} color="#000" />
                    </View>
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* Main Photo */}
                <View style={styles.photoContainer}>
                    <Image
                        source={{ uri: user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&size=400&background=random` }}
                        style={styles.mainPhoto}
                    />
                    <View style={styles.photoOverlay}>
                        <Text style={styles.nameAge}>{user.name}, {user.age}</Text>
                        <View style={styles.locationRow}>
                            <Ionicons name="location" size={16} color="#fff" />
                            <Text style={styles.location}>{user.city}, {user.country} {countryFlag}</Text>
                        </View>
                    </View>
                </View>

                {/* Quick Info Pills */}
                <View style={styles.pillsContainer}>
                    {user.religion && (
                        <View style={styles.pill}>
                            <Text style={styles.pillText}>🕌 {user.religion}</Text>
                        </View>
                    )}
                    {user.marital_status && (
                        <View style={styles.pill}>
                            <Text style={styles.pillText}>💍 {user.marital_status}</Text>
                        </View>
                    )}
                    {user.height && (
                        <View style={styles.pill}>
                            <Text style={styles.pillText}>📏 {user.height}cm</Text>
                        </View>
                    )}
                    {user.skin_tone && (
                        <View style={styles.pill}>
                            <Text style={styles.pillText}>{skinIcon} {user.skin_tone}</Text>
                        </View>
                    )}
                    {user.health_status && (
                        <View style={[styles.pill, user.health_status !== 'Healthy' && styles.pillWarning]}>
                            <Text style={styles.pillText}>{healthIcon} {user.health_status}</Text>
                        </View>
                    )}
                </View>

                {/* Bio */}
                {user.bio && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>About</Text>
                        <Text style={styles.bioText}>{user.bio}</Text>
                    </View>
                )}

                {/* Basic Info */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Basic Info</Text>
                    <View style={styles.infoGrid}>
                        {user.nationality && <InfoRow icon={nationalityFlag} label="Nationality" value={user.nationality} />}
                        {user.employment && <InfoRow icon="💼" label="Work" value={user.job_title || user.employment} />}
                        {user.education && <InfoRow icon="🎓" label="Education" value={user.education} />}
                        {user.personality && <InfoRow icon="🧠" label="Personality" value={user.personality} />}
                    </View>
                </View>

                {/* Marriage & Family */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Marriage & Family</Text>
                    <View style={styles.infoGrid}>
                        {user.marriage_type && <InfoRow icon="💒" label="Looking For" value={user.marriage_type} />}
                        {user.has_children && <InfoRow icon="👶" label="Children" value={user.has_children} />}
                        {user.future_plans && <InfoRow icon="🔮" label="Future Plans" value={user.future_plans} />}
                    </View>
                </View>

                {/* Faith */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Faith</Text>
                    <View style={styles.infoGrid}>
                        {user.religion && <InfoRow icon="🕌" label="Religion" value={user.religion} />}
                        {user.sect && <InfoRow icon="📿" label="Sect" value={user.sect} />}
                        {user.practising_level && <InfoRow icon="🙏" label="Practicing" value={user.practising_level} />}
                    </View>
                </View>

                {/* Languages */}
                {user.languages && user.languages.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Languages</Text>
                        <View style={styles.tagsContainer}>
                            {user.languages.map((lang: string) => (
                                <View key={lang} style={styles.tag}>
                                    <Text style={styles.tagText}>🗣️ {lang}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                {/* Interests */}
                {user.interests && user.interests.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Interests</Text>
                        <View style={styles.tagsContainer}>
                            {user.interests.map((interest: string) => {
                                const interestData = INTERESTS_DATA.find(i => i.value === interest);
                                return (
                                    <View key={interest} style={styles.tag}>
                                        <Text style={styles.tagText}>{interestData?.icon} {interest}</Text>
                                    </View>
                                );
                            })}
                        </View>
                    </View>
                )}

                {/* Lifestyle */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Lifestyle</Text>
                    <View style={styles.infoGrid}>
                        {user.smoking && <InfoRow icon={user.smoking === 'No' ? '🚭' : '🚬'} label="Smoking" value={user.smoking} />}
                        {user.drinking && <InfoRow icon={user.drinking === 'No' ? '🚫' : '🍷'} label="Drinking" value={user.drinking} />}
                    </View>
                </View>

                <View style={{ height: 120 }} />
            </ScrollView>

            {/* Bottom Actions */}
            <View style={styles.bottomActions}>
                <TouchableOpacity style={[styles.actionBtn, styles.passBtn]} onPress={() => router.back()}>
                    <Ionicons name="close" size={32} color="#FF4458" />
                </TouchableOpacity>
                
                <TouchableOpacity 
                    style={[styles.actionBtn, styles.messageBtn]} 
                    onPress={() => {
                        router.push({
                            pathname: `/chat/${user.id}`,
                            params: { user: JSON.stringify(user) }
                        });
                    }}
                >
                    <Ionicons name="chatbubble" size={28} color={theme.colors.primary} />
                </TouchableOpacity>
                
                <TouchableOpacity style={[styles.actionBtn, styles.likeBtn]} onPress={() => {
                    // Handle like and go back
                    router.back();
                }}>
                    <Ionicons name="heart" size={32} color="#4CD964" />
                </TouchableOpacity>
            </View>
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
        fontSize: 18,
        fontWeight: '600',
    },
    reportButton: {
        padding: 12,
        marginRight: -4,
    },
    reportIconContainer: {
        padding: 8,
    },
    content: {
        paddingBottom: 20,
    },
    photoContainer: {
        width: SCREEN_WIDTH,
        height: SCREEN_WIDTH * 1.2,
        position: 'relative',
    },
    mainPhoto: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    photoOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 20,
        backgroundColor: 'rgba(0,0,0,0.6)',
    },
    nameAge: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 4,
    },
    location: {
        color: '#fff',
        fontSize: 16,
    },
    pillsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        padding: 16,
        backgroundColor: '#fff',
    },
    pill: {
        backgroundColor: theme.colors.primaryLight,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
    },
    pillWarning: {
        backgroundColor: '#FFF3CD',
    },
    pillText: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.primary,
    },
    section: {
        backgroundColor: '#fff',
        padding: 16,
        marginTop: 10,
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
    infoGrid: {
        gap: 16,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    infoIcon: {
        fontSize: 24,
    },
    infoLabel: {
        fontSize: 13,
        color: theme.colors.textSecondary,
    },
    infoValue: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.text,
    },
    tagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    tag: {
        backgroundColor: '#f0f0f0',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
    },
    tagText: {
        fontSize: 14,
        color: theme.colors.text,
    },
    bottomActions: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 40,
        paddingVertical: 20,
        paddingBottom: 30,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#eee',
    },
    actionBtn: {
        width: 70,
        height: 70,
        borderRadius: 35,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
    },
    passBtn: {
        borderWidth: 2,
        borderColor: '#FF4458',
    },
    messageBtn: {
        borderWidth: 2,
        borderColor: theme.colors.primary,
    },
    likeBtn: {
        borderWidth: 2,
        borderColor: '#4CD964',
    },
});
