import React from 'react';
import { View, Image, StyleSheet, Text, TouchableOpacity, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../features/auth/store/authStore';
import { SubscriptionTier } from '../types/user';
import { router } from 'expo-router';

interface BlurredImageProps {
    uri: string;
    style?: any;
    showUpgradePrompt?: boolean;
}

export const BlurredImage: React.FC<BlurredImageProps> = ({ uri, style, showUpgradePrompt = true }) => {
    const user = useAuthStore(state => state.user);
    
    // Check if user can see unblurred images (VIP, Super VIP, or trial)
    const canSeeUnblurred = user?.subscription_tier === SubscriptionTier.VIP || 
                           user?.subscription_tier === SubscriptionTier.SUPER_VIP ||
                           user?.is_trial;
    
    if (canSeeUnblurred) {
        return <Image source={{ uri }} style={style} />;
    }
    
    return (
        <View style={[style, styles.container]}>
            {/* Blurred image using opacity layers */}
            <Image 
                source={{ uri }} 
                style={[style, styles.blurredImage]}
                blurRadius={Platform.OS === 'ios' ? 25 : 15}
            />
            
            {/* Overlay */}
            <LinearGradient 
                colors={['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.5)']} 
                style={styles.overlay}
            >
                {showUpgradePrompt && (
                    <TouchableOpacity 
                        style={styles.upgradePrompt}
                        onPress={() => router.push('/subscription')}
                    >
                        <Ionicons name="lock-closed" size={32} color="#FFD700" />
                        <Text style={styles.upgradeText}>صورة مشوشة</Text>
                        <Text style={styles.upgradeSubtext}>قم بالترقية لـ VIP لمشاهدة الصور</Text>
                        <View style={styles.upgradeBtn}>
                            <Text style={styles.upgradeBtnText}>ترقية الآن</Text>
                        </View>
                    </TouchableOpacity>
                )}
            </LinearGradient>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'relative',
        overflow: 'hidden',
    },
    blurredImage: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
    },
    upgradePrompt: {
        alignItems: 'center',
        padding: 20,
    },
    upgradeText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: 10,
    },
    upgradeSubtext: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 14,
        marginTop: 5,
        textAlign: 'center',
    },
    upgradeBtn: {
        backgroundColor: '#FFD700',
        paddingHorizontal: 24,
        paddingVertical: 10,
        borderRadius: 20,
        marginTop: 15,
    },
    upgradeBtnText: {
        color: '#333',
        fontWeight: 'bold',
        fontSize: 14,
    },
});
