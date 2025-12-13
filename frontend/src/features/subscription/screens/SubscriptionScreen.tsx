import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Modal } from 'react-native';
import { theme } from '../../../shared/theme/theme';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuthStore } from '../../auth/store/authStore';
import { SubscriptionTier } from '../../../shared/types/user';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';

const PLANS = [
    {
        id: SubscriptionTier.BASIC,
        name: 'Basic',
        price: 'Free',
        features: ['3 Messages / Day', 'No Voice Match'],
        color: '#9E9E9E'
    },
    {
        id: SubscriptionTier.BASIC_PLUS,
        name: 'Basic Plus',
        price: '$4.99 / mo',
        features: ['Unlimited Messages', 'No Voice Match'],
        color: '#4CAF50'
    },
    {
        id: SubscriptionTier.VIP,
        name: 'VIP',
        price: '$9.99 / mo',
        features: ['Unlimited Messages', 'Voice Match (Standard)'],
        color: '#FFC107'
    },
    {
        id: SubscriptionTier.SUPER_VIP,
        name: 'Super VIP',
        price: '$19.99 / mo',
        features: ['Unlimited Messages', 'Voice Match (Priority)', 'See Who Liked You'],
        color: '#E91E63'
    }
];

export const SubscriptionScreen = () => {
    const user = useAuthStore(state => state.user);
    const [selectedPlan, setSelectedPlan] = useState(user?.subscription_tier || SubscriptionTier.BASIC);

    const handleUpgrade = (tier: SubscriptionTier) => {
        // Mock upgrade logic - in real app, integrate IAP
        alert(`Upgrading to ${tier}... (Mock)`);
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
                    <Ionicons name="close" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Premium Plans</Text>
                <View style={{width: 24}} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                
                {/* Trial Banner */}
                {user?.is_trial && (
                    <LinearGradient colors={['#FF9800', '#F57C00']} style={styles.trialBanner}>
                        <Text style={styles.trialTitle}>Free Trial Active</Text>
                        <Text style={styles.trialText}>You have Super VIP access for 3 days.</Text>
                    </LinearGradient>
                )}

                <Text style={styles.subtitle}>Choose the plan that fits your journey.</Text>

                {PLANS.map((plan) => {
                    const isCurrent = user?.subscription_tier === plan.id;
                    const isSelected = selectedPlan === plan.id;

                    return (
                        <TouchableOpacity 
                            key={plan.id} 
                            style={[
                                styles.card, 
                                isSelected && { borderColor: plan.color, borderWidth: 2 },
                                isCurrent && { backgroundColor: '#F0F0F0' }
                            ]}
                            onPress={() => setSelectedPlan(plan.id)}
                        >
                            <View style={styles.cardHeader}>
                                <Text style={[styles.planName, { color: plan.color }]}>{plan.name}</Text>
                                {isCurrent && <View style={styles.badge}><Text style={styles.badgeText}>CURRENT</Text></View>}
                            </View>
                            <Text style={styles.price}>{plan.price}</Text>
                            
                            <View style={styles.features}>
                                {plan.features.map((feat, i) => (
                                    <View key={i} style={styles.featureRow}>
                                        <Ionicons name="checkmark-circle" size={18} color={plan.color} />
                                        <Text style={styles.featureText}>{feat}</Text>
                                    </View>
                                ))}
                            </View>
                        </TouchableOpacity>
                    );
                })}

                <TouchableOpacity style={styles.upgradeBtn} onPress={() => handleUpgrade(selectedPlan)}>
                    <Text style={styles.upgradeText}>
                        {selectedPlan === user?.subscription_tier ? "Manage Subscription" : `Upgrade to ${selectedPlan}`}
                    </Text>
                </TouchableOpacity>

            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    closeBtn: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    content: {
        padding: 20,
        paddingBottom: 40,
    },
    trialBanner: {
        padding: 16,
        borderRadius: 12,
        marginBottom: 20,
        alignItems: 'center',
    },
    trialTitle: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 18,
        marginBottom: 4,
    },
    trialText: {
        color: '#fff',
        fontSize: 14,
    },
    subtitle: {
        textAlign: 'center',
        color: theme.colors.textSecondary,
        marginBottom: 20,
        fontSize: 16,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        ...theme.shadows.soft,
        borderWidth: 1,
        borderColor: '#eee',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    planName: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    price: {
        fontSize: 24,
        fontWeight: 'bold',
        color: theme.colors.text,
        marginBottom: 16,
    },
    badge: {
        backgroundColor: '#eee',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    badgeText: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#666',
    },
    features: {
        gap: 8,
    },
    featureRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    featureText: {
        fontSize: 14,
        color: theme.colors.text,
    },
    upgradeBtn: {
        backgroundColor: theme.colors.primary,
        padding: 18,
        borderRadius: 30,
        alignItems: 'center',
        marginTop: 10,
        ...theme.shadows.medium,
    },
    upgradeText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 18,
    }
});
