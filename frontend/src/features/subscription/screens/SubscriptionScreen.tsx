import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Dimensions, Alert, ActivityIndicator } from 'react-native';
import { theme } from '../../../shared/theme/theme';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuthStore } from '../../auth/store/authStore';
import { SubscriptionTier } from '../../../shared/types/user';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { revenueCatService, ENTITLEMENTS } from '../../../shared/services/revenueCatService';
import { PurchasesPackage } from 'react-native-purchases';

const { width } = Dimensions.get('window');

const PLANS = [
    {
        id: 'basic',
        entitlement: null,
        name: 'الأساسية',
        nameEn: 'Basic (Free)',
        priceAED: 'مجاني',
        priceUSD: 'Free',
        features: [
            { icon: '💬', text: '3 رسائل يومياً لكل محادثة', available: true },
            { icon: '🔒', text: 'الصور مشوشة', available: false },
            { icon: '🎤', text: 'البحث الصوتي', available: false },
            { icon: '⭐', text: 'الأولوية في الظهور', available: false },
        ],
        gradient: ['#9E9E9E', '#616161'],
        recommended: false
    },
    {
        id: 'basic_plus',
        entitlement: ENTITLEMENTS.BASIC_PLUS,
        name: 'بيسك بلس',
        nameEn: 'Basic Plus',
        priceAED: '٤ د.إ',
        priceUSD: '$0.99',
        features: [
            { icon: '💬', text: 'رسائل غير محدودة', available: true },
            { icon: '🔒', text: 'الصور مشوشة', available: false },
            { icon: '🎤', text: 'البحث الصوتي', available: false },
            { icon: '⭐', text: 'الأولوية في الظهور', available: false },
        ],
        gradient: ['#4CAF50', '#2E7D32'],
        recommended: false
    },
    {
        id: 'vip',
        entitlement: ENTITLEMENTS.VIP,
        name: 'VIP',
        nameEn: 'VIP',
        priceAED: '١٠ د.إ',
        priceUSD: '$2.49',
        features: [
            { icon: '💬', text: 'رسائل غير محدودة', available: true },
            { icon: '🖼️', text: 'فتح الصور (بدون تشويش)', available: true },
            { icon: '✓', text: 'شارة موثق', available: true },
            { icon: '⭐', text: 'أولوية في الظهور', available: true },
            { icon: '🎤', text: 'البحث الصوتي', available: false },
        ],
        gradient: ['#FFB300', '#FF8F00'],
        recommended: true
    },
    {
        id: 'super_vip',
        entitlement: ENTITLEMENTS.SUPER_VIP,
        name: 'سوبر VIP',
        nameEn: 'Super VIP',
        priceAED: '٢٠ د.إ',
        priceUSD: '$4.99',
        features: [
            { icon: '💬', text: 'رسائل غير محدودة', available: true },
            { icon: '🖼️', text: 'فتح الصور (بدون تشويش)', available: true },
            { icon: '✓', text: 'شارة موثق', available: true },
            { icon: '🎤', text: 'البحث الصوتي', available: true },
            { icon: '🔍', text: 'فلاتر بحث متقدمة', available: true },
            { icon: '🚀', text: 'أعلى أولوية في الظهور', available: true },
        ],
        gradient: ['#E91E63', '#AD1457'],
        recommended: false
    }
];

const BAN_SKIP_PRICE = { aed: '٤٥ د.إ', usd: '$9.99' };

export const SubscriptionScreen = () => {
    const { user, token } = useAuthStore();
    const [selectedPlan, setSelectedPlan] = useState('vip');
    const [showUSD, setShowUSD] = useState(false);
    const [loading, setLoading] = useState(false);
    const [packages, setPackages] = useState<PurchasesPackage[]>([]);
    const [currentTier, setCurrentTier] = useState<string>('Basic');

    // Initialize RevenueCat and load offerings
    useEffect(() => {
        initializePayments();
    }, []);

    const initializePayments = async () => {
        try {
            // Initialize RevenueCat with user ID
            if (user?.id) {
                await revenueCatService.initialize(user.id);
            }

            // Get available packages
            const offering = await revenueCatService.getOfferings();
            if (offering?.availablePackages) {
                setPackages(offering.availablePackages);
            }

            // Get current subscription status
            const status = await revenueCatService.getSubscriptionStatus();
            setCurrentTier(status.tier);
        } catch (error) {
            console.error('Error initializing payments:', error);
        }
    };

    const handlePurchase = async (planId: string) => {
        if (planId === 'basic') return; // Free plan

        setLoading(true);

        try {
            // Find the matching package
            const pkg = packages.find(p => 
                p.identifier.toLowerCase().includes(planId.toLowerCase())
            );

            if (!pkg) {
                // If no package found, show coming soon message
                Alert.alert(
                    '🔜 قريباً',
                    'سيتم تفعيل الدفع عند نشر التطبيق على المتجر',
                    [{ text: 'حسناً' }]
                );
                setLoading(false);
                return;
            }

            const result = await revenueCatService.purchasePackage(pkg);

            if (result.success) {
                Alert.alert('✅ تم!', 'تم الاشتراك بنجاح');
                const status = await revenueCatService.getSubscriptionStatus();
                setCurrentTier(status.tier);
            } else if (result.error !== 'cancelled') {
                Alert.alert('خطأ', 'فشل في إتمام الشراء. حاول مرة أخرى.');
            }
        } catch (error) {
            console.error('Purchase error:', error);
            Alert.alert('خطأ', 'حدث خطأ أثناء الشراء');
        } finally {
            setLoading(false);
        }
    };

    const handleRestore = async () => {
        setLoading(true);
        try {
            await revenueCatService.restorePurchases();
            const status = await revenueCatService.getSubscriptionStatus();
            setCurrentTier(status.tier);
        } catch (error) {
            console.error('Restore error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleBanSkip = () => {
        Alert.alert(
            'تخطي الحظر',
            `هل تريد شراء تخطي الحظر الفوري؟\nالسعر: ${showUSD ? BAN_SKIP_PRICE.usd : BAN_SKIP_PRICE.aed}`,
            [
                { text: 'إلغاء', style: 'cancel' },
                { text: 'شراء', onPress: () => handlePurchase('ban_skip') }
            ]
        );
    };

    const selectedPlanData = PLANS.find(p => p.id === selectedPlan);

    // Calculate trial days remaining
    const getTrialDaysRemaining = () => {
        if (!user?.is_trial || !user?.subscription_expiry) return 0;
        const expiry = new Date(user.subscription_expiry);
        const now = new Date();
        const diff = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        return Math.max(0, diff);
    };

    const trialDays = getTrialDaysRemaining();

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
                    <Text style={styles.headerSubtitle}>اختر الخطة المناسبة لك</Text>
                </View>
                
                {/* Currency Toggle */}
                <TouchableOpacity 
                    style={styles.currencyToggle} 
                    onPress={() => setShowUSD(!showUSD)}
                >
                    <Text style={styles.currencyText}>
                        {showUSD ? '🇺🇸 USD' : '🇦🇪 AED'}
                    </Text>
                </TouchableOpacity>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                
                {/* Trial Banner */}
                {user?.is_trial && trialDays > 0 && (
                    <LinearGradient colors={['#FF9800', '#F57C00']} style={styles.trialBanner}>
                        <View style={styles.trialRow}>
                            <Ionicons name="gift" size={28} color="#fff" />
                            <View style={styles.trialTextContainer}>
                                <Text style={styles.trialTitle}>🎉 فترة تجريبية مجانية!</Text>
                                <Text style={styles.trialText}>
                                    لديك Super VIP مجاناً - متبقي {trialDays} {trialDays === 1 ? 'يوم' : 'أيام'}
                                </Text>
                            </View>
                        </View>
                    </LinearGradient>
                )}

                {/* Free Trial Info */}
                <View style={styles.freeTrialInfo}>
                    <Text style={styles.freeTrialTitle}>🎁 للمستخدمين الجدد</Text>
                    <Text style={styles.freeTrialText}>
                        جميع المستخدمين الجدد يحصلون على 3 أيام Super VIP مجاناً!
                    </Text>
                </View>

                {/* Plans Grid */}
                <View style={styles.plansGrid}>
                    {PLANS.map((plan) => {
                        const isCurrent = currentTier.toLowerCase().replace('_', '') === plan.id.replace('_', '');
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
                                        <Text style={styles.price}>
                                            {showUSD ? plan.priceUSD : plan.priceAED}
                                        </Text>
                                        {plan.id !== 'basic' && (
                                            <Text style={styles.period}>/شهر</Text>
                                        )}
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
                {selectedPlan !== 'basic' && currentTier.toLowerCase().replace('_', '') !== selectedPlan.replace('_', '') && (
                    <TouchableOpacity 
                        style={styles.upgradeBtn} 
                        onPress={() => handlePurchase(selectedPlan)}
                        disabled={loading}
                    >
                        <LinearGradient 
                            colors={selectedPlanData?.gradient || [theme.colors.primary, '#00695C']} 
                            style={styles.upgradeBtnGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <>
                                    <Text style={styles.upgradeText}>
                                        اشترك في {selectedPlanData?.name}
                                    </Text>
                                    <Ionicons name="arrow-forward" size={20} color="#fff" />
                                </>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>
                )}

                {/* Restore Purchases */}
                <TouchableOpacity style={styles.restoreBtn} onPress={handleRestore} disabled={loading}>
                    <Text style={styles.restoreText}>استعادة المشتريات</Text>
                </TouchableOpacity>

                {/* Ban Skip Option */}
                <View style={styles.banSkipSection}>
                    <Text style={styles.banSkipTitle}>🚫 تخطي الحظر</Text>
                    <Text style={styles.banSkipDesc}>
                        إذا تم حظر حسابك، يمكنك إلغاء الحظر فوراً
                    </Text>
                    <TouchableOpacity style={styles.banSkipBtn} onPress={handleBanSkip}>
                        <Text style={styles.banSkipBtnText}>
                            شراء ({showUSD ? BAN_SKIP_PRICE.usd : BAN_SKIP_PRICE.aed})
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Payment Methods */}
                <View style={styles.paymentMethods}>
                    <Text style={styles.paymentTitle}>🔒 طرق الدفع الآمنة</Text>
                    <View style={styles.paymentIcons}>
                        <View style={styles.paymentIcon}>
                            <Ionicons name="logo-apple" size={30} color="#000" />
                            <Text style={styles.paymentIconText}>Apple Pay</Text>
                        </View>
                        <View style={styles.paymentIcon}>
                            <Ionicons name="logo-google" size={30} color="#4285F4" />
                            <Text style={styles.paymentIconText}>Google Pay</Text>
                        </View>
                    </View>
                </View>

                {/* Terms */}
                <Text style={styles.terms}>
                    بالاشتراك، أنت توافق على الشروط والأحكام.{'\n'}
                    يتجدد الاشتراك تلقائياً. يمكنك الإلغاء في أي وقت من إعدادات المتجر.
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
    currencyToggle: { 
        position: 'absolute', top: 15, right: 20, 
        backgroundColor: 'rgba(255,255,255,0.2)', 
        paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 
    },
    currencyText: { color: '#fff', fontWeight: '600', fontSize: 14 },
    
    content: { padding: 20, paddingBottom: 40 },
    
    // Free Trial Info
    freeTrialInfo: { 
        backgroundColor: '#E8F5E9', padding: 16, borderRadius: 12, 
        marginBottom: 20, borderLeftWidth: 4, borderLeftColor: '#4CAF50' 
    },
    freeTrialTitle: { fontWeight: 'bold', fontSize: 16, color: '#2E7D32', marginBottom: 4 },
    freeTrialText: { color: '#388E3C', fontSize: 14, lineHeight: 20 },
    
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
    price: { fontSize: 28, fontWeight: 'bold', color: theme.colors.text },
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
    
    // Restore Button
    restoreBtn: { alignSelf: 'center', marginTop: 15, padding: 10 },
    restoreText: { color: theme.colors.primary, fontSize: 14 },
    
    // Ban Skip Section
    banSkipSection: { 
        backgroundColor: '#FFF3E0', padding: 16, borderRadius: 12, 
        marginTop: 20, alignItems: 'center' 
    },
    banSkipTitle: { fontWeight: 'bold', fontSize: 16, color: '#E65100' },
    banSkipDesc: { color: '#F57C00', fontSize: 13, textAlign: 'center', marginTop: 4 },
    banSkipBtn: { 
        backgroundColor: '#FF5722', paddingHorizontal: 20, paddingVertical: 10, 
        borderRadius: 20, marginTop: 12 
    },
    banSkipBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
    
    // Payment Methods
    paymentMethods: {
        backgroundColor: '#fff', padding: 16, borderRadius: 12,
        marginTop: 20, alignItems: 'center'
    },
    paymentTitle: { fontWeight: 'bold', fontSize: 14, color: '#333', marginBottom: 12 },
    paymentIcons: { flexDirection: 'row', gap: 30 },
    paymentIcon: { alignItems: 'center' },
    paymentIconText: { fontSize: 12, color: '#666', marginTop: 4 },
    
    terms: { 
        textAlign: 'center', color: theme.colors.textSecondary, 
        fontSize: 12, marginTop: 20, lineHeight: 18 
    },
});
