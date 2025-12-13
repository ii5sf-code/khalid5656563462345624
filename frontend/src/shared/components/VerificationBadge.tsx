import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { SubscriptionTier } from '../types/user';

interface VerificationBadgeProps {
    tier: string;
    size?: 'small' | 'medium' | 'large';
    showLabel?: boolean;
}

export const VerificationBadge = ({ tier, size = 'medium', showLabel = false }: VerificationBadgeProps) => {
    const getSize = () => {
        switch (size) {
            case 'small': return 14;
            case 'medium': return 18;
            case 'large': return 24;
        }
    };

    const iconSize = getSize();

    if (tier === SubscriptionTier.SUPER_VIP) {
        return (
            <View style={styles.badgeContainer}>
                <View style={[styles.badge, styles.superVipBadge]}>
                    <MaterialCommunityIcons name="crown" size={iconSize} color="#FFD700" />
                </View>
                {showLabel && <Text style={styles.superVipLabel}>Super VIP</Text>}
            </View>
        );
    }

    if (tier === SubscriptionTier.VIP) {
        return (
            <View style={styles.badgeContainer}>
                <View style={[styles.badge, styles.vipBadge]}>
                    <Ionicons name="checkmark-circle" size={iconSize} color="#9B59B6" />
                </View>
                {showLabel && <Text style={styles.vipLabel}>VIP</Text>}
            </View>
        );
    }

    if (tier === SubscriptionTier.BASIC_PLUS) {
        return (
            <View style={styles.badgeContainer}>
                <View style={[styles.badge, styles.basicPlusBadge]}>
                    <Ionicons name="checkmark-circle" size={iconSize} color="#3498DB" />
                </View>
                {showLabel && <Text style={styles.basicPlusLabel}>Basic+</Text>}
            </View>
        );
    }

    // Basic - no badge
    return null;
};

// Helper function to get badge icon for inline use
export const getBadgeIcon = (tier: string) => {
    if (tier === SubscriptionTier.SUPER_VIP) return '👑';
    if (tier === SubscriptionTier.VIP) return '💎';
    if (tier === SubscriptionTier.BASIC_PLUS) return '✓';
    return '';
};

const styles = StyleSheet.create({
    badgeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    badge: {
        borderRadius: 10,
    },
    superVipBadge: {},
    vipBadge: {},
    basicPlusBadge: {},
    superVipLabel: {
        color: '#FFD700',
        fontSize: 12,
        fontWeight: '600',
        marginLeft: 4,
    },
    vipLabel: {
        color: '#9B59B6',
        fontSize: 12,
        fontWeight: '600',
        marginLeft: 4,
    },
    basicPlusLabel: {
        color: '#3498DB',
        fontSize: 12,
        fontWeight: '600',
        marginLeft: 4,
    },
});
