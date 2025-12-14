import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Dimensions } from 'react-native';
import { theme } from '../../../shared/theme/theme';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuthStore } from '../../auth/store/authStore';
import { SubscriptionTier } from '../../../shared/types/user';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

const PLANS = [
    {
        id: SubscriptionTier.BASIC,
        name: 'الأساسية',
        nameEn: 'Basic',
        price: 'مجاني',
        priceValue: 0,
        period: '',
        features: [
            { icon: '💬', text: '3 رسائل يومياً', available: true },
            { icon: '🎤', text: 'المحادثات الصوتية', available: false },
            { icon: '👀', text: 'من أعجب بك', available: false },
            { icon: '⭐', text: 'المفضلة غير محدودة', available: false },
        ],
        gradient: ['#9E9E9E', '#757575'],
        recommended: false
    },
    {
        id: SubscriptionTier.BASIC_PLUS,
        name: 'بلس',
        nameEn: 'Plus',
        price: '٤.٩٩$',
        priceValue: 4.99,
        period: '/ شهر',
        features: [
            { icon: '💬', text: 'رسائل غير محدودة', available: true },
            { icon: '🎤', text: 'المحادثات الصوتية', available: false },
            { icon: '👀', text: 'من أعجب بك', available: false },
            { icon: '⭐', text: 'المفضلة غير محدودة', available: true },
        ],
        gradient: ['#4CAF50', '#2E7D32'],
        recommended: false
    },
    {
        id: SubscriptionTier.VIP,
        name: 'VIP',
        nameEn: 'VIP',
        price: '٩.٩٩$',
        priceValue: 9.99,
        period: '/ شهر',
        features: [
            { icon: '💬', text: 'رسائل غير محدودة', available: true },
            { icon: '🎤', text: 'المحادثات الصوتية', available: true },
            { icon: '👀', text: 'من أعجب بك', available: false },
            { icon: '⭐', text: 'المفضلة غير محدودة', available: true },
        ],
        gradient: ['#FFB300', '#FF8F00'],
        recommended: true
    },
    {
        id: SubscriptionTier.SUPER_VIP,
        name: 'سوبر VIP',
        nameEn: 'Super VIP',
        price: '١٩.٩٩$',
        priceValue: 19.99,
        period: '/ شهر',
        features: [
            { icon: '💬', text: 'رسائل غير محدودة', available: true },
            { icon: '🎤', text: 'المحادثات الصوتية (أولوية)', available: true },
            { icon: '👀', text: 'من أعجب بك', available: true },
            { icon: '⭐', text: 'المفضلة غير محدودة', available: true },
            { icon: '🚀', text: 'ظهور أكثر', available: true },
        ],
        gradient: ['#E91E63', '#AD1457'],
        recommended: false
    }
];

export const SubscriptionScreen = () => {
    const user = useAuthStore(state => state.user);
    const [selectedPlan, setSelectedPlan] = useState(user?.subscription_tier || SubscriptionTier.VIP);

    const handleUpgrade = (tier: SubscriptionTier) => {
        alert(`جاري الترقية إلى ${tier}... (تجريبي)`);
    };

    const selectedPlanData = PLANS.find(p => p.id === selectedPlan);

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <LinearGradient colors={[theme.colors.primary, '#00695C']} style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <View style={styles.headerContent}>
                    <MaterialCommunityIcons name="crown" size={50} color="#FFD700" />
                    <Text style={styles.headerTitle}>خطط الاشتراك</Text>
                    <Text style={styles.headerSubtitle}>اختر الخطة المناسبة لرحلتك</Text>
                </View>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                
                {/* Trial Banner */}
                {user?.is_trial && (
                    <LinearGradient colors={['#FF9800', '#F57C00']} style={styles.trialBanner}>
                        <View style={styles.trialRow}>
                            <Ionicons name="gift" size={24} color="#fff" />
                            <View style={styles.trialTextContainer}>
                                <Text style={styles.trialTitle}>🎉 الفترة التجريبية نشطة</Text>
                                <Text style={styles.trialText}>لديك صلاحيات Super VIP لمدة 3 أيام مجاناً</Text>
                            </View>
                        </View>
                    </LinearGradient>
                )}

                {/* Plans Grid */}
                <View style={styles.plansGrid}>
                    {PLANS.map((plan) => {
                        const isCurrent = user?.subscription_tier === plan.id;
                        const isSelected = selectedPlan === plan.id;

                        return (
                            <TouchableOpacity 
                                key={plan.id} 
                                style={[
                                    styles.planCard,
                                    isSelected && styles.planCardSelected,
                                ]}
                                onPress={() => setSelectedPlan(plan.id)}
                                activeOpacity={0.8}
                            >
                                {plan.recommended && (
                                    <View style={styles.recommendedBadge}>
                                        <Text style={styles.recommendedText}>⭐ الأفضل</Text>
                                    </View>
                                )}
                                
                                <LinearGradient colors={plan.gradient} style={styles.planHeader}>
                                    <Text style={styles.planName}>{plan.name}</Text>
                                    <Text style={styles.planNameEn}>{plan.nameEn}</Text>
                                </LinearGradient>

                                <View style={styles.planBody}>
                                    <View style={styles.priceContainer}>
                                        <Text style={styles.price}>{plan.price}</Text>
                                        <Text style={styles.period}>{plan.period}</Text>
                                    </View>

                                    <View style={styles.featuresContainer}>
                                        {plan.features.map((feat, i) => (
                                            <View key={i} style={styles.featureRow}>
                                                <Text style={styles.featureIcon}>{feat.icon}</Text>
                                                <Text style={[
                                                    styles.featureText, 
                                                    !feat.available && styles.featureDisabled
                                                ]}>
                                                    {feat.text}
                                                </Text>
                                                <Ionicons 
                                                    name={feat.available ? "checkmark-circle" : "close-circle"} 
                                                    size={18} 
                                                    color={feat.available ? '#4CAF50' : '#ccc'} 
                                                />
                                            </View>
                                        ))}
                                    </View>

                                    {isCurrent && (
                                        <View style={styles.currentBadge}>
                                            <Text style={styles.currentBadgeText}>✓ خطتك الحالية</Text>
                                        </View>
                                    )}
                                </View>

                                {isSelected && (
                                    <View style={styles.selectedIndicator}>
                                        <Ionicons name="checkmark-circle" size={24} color={theme.colors.primary} />
                                    </View>
                                )}
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {/* Upgrade Button */}
                <TouchableOpacity 
                    style={styles.upgradeBtn} 
                    onPress={() => handleUpgrade(selectedPlan)}
                >
                    <LinearGradient 
                        colors={selectedPlanData?.gradient || [theme.colors.primary, '#00695C']} 
                        style={styles.upgradeBtnGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                    >
                        <Text style={styles.upgradeText}>
                            {selectedPlan === user?.subscription_tier ? "إدارة الاشتراك" : `ترقية إلى ${selectedPlanData?.name}`}
                        </Text>
                        <Ionicons name="arrow-forward" size={20} color="#fff" />
                    </LinearGradient>
                </TouchableOpacity>

                {/* Terms */}
                <Text style={styles.terms}>
                    بالاشتراك، أنت توافق على الشروط والأحكام. يتجدد الاشتراك تلقائياً.
                </Text>

            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    
    // Header
    header: { paddingTop: 10, paddingBottom: 30, paddingHorizontal: 20 },
    closeBtn: { alignSelf: 'flex-start', padding: 8 },
    headerContent: { alignItems: 'center', marginTop: -10 },
    headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginTop: 10 },
    headerSubtitle: { fontSize: 16, color: 'rgba(255,255,255,0.8)', marginTop: 5 },
    
    content: { padding: 20, paddingBottom: 40 },
    
    // Trial Banner
    trialBanner: { padding: 16, borderRadius: 16, marginBottom: 20 },
    trialRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    trialTextContainer: { flex: 1 },
    trialTitle: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    trialText: { color: 'rgba(255,255,255,0.9)', fontSize: 13, marginTop: 2 },
    
    // Plans Grid
    plansGrid: { gap: 16 },
    planCard: { 
        backgroundColor: '#fff', borderRadius: 20, overflow: 'hidden',
        shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1, shadowRadius: 10, elevation: 5,
        borderWidth: 2, borderColor: 'transparent'
    },
    planCardSelected: { borderColor: theme.colors.primary },
    
    recommendedBadge: { 
        position: 'absolute', top: 12, right: 12, zIndex: 10,
        backgroundColor: '#FFD700', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12
    },
    recommendedText: { fontSize: 12, fontWeight: 'bold', color: '#333' },
    
    planHeader: { padding: 16, alignItems: 'center' },
    planName: { fontSize: 22, fontWeight: 'bold', color: '#fff' },
    planNameEn: { fontSize: 14, color: 'rgba(255,255,255,0.8)' },
    
    planBody: { padding: 16 },
    priceContainer: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', marginBottom: 16 },
    price: { fontSize: 32, fontWeight: 'bold', color: theme.colors.text },
    period: { fontSize: 14, color: theme.colors.textSecondary, marginLeft: 4 },
    
    featuresContainer: { gap: 10 },
    featureRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    featureIcon: { fontSize: 18, width: 24 },
    featureText: { flex: 1, fontSize: 14, color: theme.colors.text },
    featureDisabled: { color: '#bbb', textDecorationLine: 'line-through' },
    
    currentBadge: { 
        backgroundColor: theme.colors.primaryLight, 
        paddingHorizontal: 12, paddingVertical: 6, 
        borderRadius: 20, alignSelf: 'center', marginTop: 12 
    },
    currentBadgeText: { color: theme.colors.primary, fontWeight: '600', fontSize: 13 },
    
    selectedIndicator: { position: 'absolute', top: 12, left: 12 },
    
    // Upgrade Button
    upgradeBtn: { marginTop: 20, borderRadius: 30, overflow: 'hidden' },
    upgradeBtnGradient: { 
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
        paddingVertical: 18, paddingHorizontal: 30
    },
    upgradeText: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
    
    terms: { 
        textAlign: 'center', color: theme.colors.textSecondary, 
        fontSize: 12, marginTop: 16, lineHeight: 18 
    },
});
