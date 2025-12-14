import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Animated, Dimensions, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '../../../shared/theme/theme';
import { useAuthStore } from '../../auth/store/authStore';
import { api } from '../../../shared/services/api';
import { router } from 'expo-router';
import { SubscriptionTier } from '../../../shared/types/user';

const { width, height } = Dimensions.get('window');

type VoiceStatus = 'idle' | 'searching' | 'matched' | 'in_call';

export const VoiceMatchScreen = () => {
    const { user, token } = useAuthStore();
    const [status, setStatus] = useState<VoiceStatus>('idle');
    const [matchedUser, setMatchedUser] = useState<any>(null);
    const [timer, setTimer] = useState(0);
    
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const rotateAnim = useRef(new Animated.Value(0)).current;
    
    // Check if user can access voice match
    const canAccessVoice = user?.subscription_tier === SubscriptionTier.SUPER_VIP || user?.is_trial;
    
    // Pulse animation
    useEffect(() => {
        if (status === 'searching') {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, {
                        toValue: 1.3,
                        duration: 1000,
                        useNativeDriver: true,
                    }),
                    Animated.timing(pulseAnim, {
                        toValue: 1,
                        duration: 1000,
                        useNativeDriver: true,
                    }),
                ])
            ).start();
            
            Animated.loop(
                Animated.timing(rotateAnim, {
                    toValue: 1,
                    duration: 3000,
                    useNativeDriver: true,
                })
            ).start();
        } else {
            pulseAnim.setValue(1);
            rotateAnim.setValue(0);
        }
    }, [status]);
    
    // Timer for call
    useEffect(() => {
        let interval: any;
        if (status === 'in_call') {
            interval = setInterval(() => {
                setTimer(prev => prev + 1);
            }, 1000);
        } else {
            setTimer(0);
        }
        return () => clearInterval(interval);
    }, [status]);
    
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };
    
    const startSearching = async () => {
        if (!canAccessVoice) {
            Alert.alert(
                '🎤 البحث الصوتي',
                'هذه الميزة متاحة فقط لمشتركي Super VIP',
                [
                    { text: 'إلغاء', style: 'cancel' },
                    { text: 'ترقية الآن', onPress: () => router.push('/subscription') }
                ]
            );
            return;
        }
        
        setStatus('searching');
        
        try {
            const response = await api.post('/voice/join-queue', {}, { params: { token } });
            
            if (response.data.status === 'matched') {
                setStatus('matched');
                // Fetch matched user info
                const userResponse = await api.get(`/users/${response.data.partner_id}`, { params: { token } });
                setMatchedUser(userResponse.data);
                
                // Auto-start call after 3 seconds
                setTimeout(() => setStatus('in_call'), 3000);
            }
            
            // Poll for match if still waiting
            if (response.data.status === 'waiting') {
                const pollInterval = setInterval(async () => {
                    const statusResponse = await api.get('/voice/queue-status', { params: { token } });
                    if (statusResponse.data.status === 'matched') {
                        clearInterval(pollInterval);
                        setStatus('matched');
                    }
                }, 3000);
                
                // Stop polling after 2 minutes
                setTimeout(() => {
                    clearInterval(pollInterval);
                    if (status === 'searching') {
                        setStatus('idle');
                        Alert.alert('😔', 'لم يتم العثور على شخص متاح. حاول مرة أخرى لاحقاً.');
                    }
                }, 120000);
            }
        } catch (error: any) {
            console.error('Voice match error:', error);
            setStatus('idle');
            Alert.alert('خطأ', error.response?.data?.detail || 'حدث خطأ. حاول مرة أخرى.');
        }
    };
    
    const stopSearching = async () => {
        try {
            await api.post('/voice/leave-queue', {}, { params: { token } });
        } catch (error) {
            console.error('Leave queue error:', error);
        }
        setStatus('idle');
    };
    
    const endCall = () => {
        Alert.alert(
            'إنهاء المكالمة',
            'هل تريد إنهاء المكالمة؟',
            [
                { text: 'إلغاء', style: 'cancel' },
                { 
                    text: 'إنهاء', 
                    style: 'destructive',
                    onPress: () => {
                        setStatus('idle');
                        setMatchedUser(null);
                    }
                }
            ]
        );
    };
    
    const likeUser = async () => {
        if (matchedUser) {
            try {
                await api.post('/discover/swipe', {
                    target_user_id: matchedUser.id,
                    action: 'like'
                }, { params: { token } });
                Alert.alert('❤️', 'تم الإعجاب!');
            } catch (error) {
                console.error('Like error:', error);
            }
        }
    };
    
    const rotation = rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    return (
        <LinearGradient
            colors={canAccessVoice ? ['#00897B', '#00695C', '#004D40'] : ['#424242', '#212121']}
            style={styles.container}
        >
            <SafeAreaView style={styles.safeArea}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={24} color="#fff" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>البحث الصوتي</Text>
                    <View style={{ width: 24 }} />
                </View>

                {/* Main Content */}
                <View style={styles.content}>
                    {/* Status Display */}
                    {status === 'idle' && (
                        <View style={styles.idleContainer}>
                            <MaterialCommunityIcons name="microphone-outline" size={80} color="rgba(255,255,255,0.3)" />
                            <Text style={styles.idleText}>
                                {canAccessVoice 
                                    ? 'اضغط للبحث عن شخص للتحدث معه'
                                    : 'هذه الميزة متاحة لمشتركي Super VIP فقط'
                                }
                            </Text>
                        </View>
                    )}
                    
                    {status === 'searching' && (
                        <View style={styles.searchingContainer}>
                            <Animated.View style={[
                                styles.pulseCircle,
                                { transform: [{ scale: pulseAnim }] }
                            ]}>
                                <Animated.View style={{ transform: [{ rotate: rotation }] }}>
                                    <MaterialCommunityIcons name="magnify" size={60} color="#fff" />
                                </Animated.View>
                            </Animated.View>
                            <Text style={styles.searchingText}>جاري البحث...</Text>
                            <Text style={styles.searchingSubtext}>سيتم إعلامك عند العثور على شخص</Text>
                        </View>
                    )}
                    
                    {status === 'matched' && (
                        <View style={styles.matchedContainer}>
                            <MaterialCommunityIcons name="account-check" size={80} color="#4CAF50" />
                            <Text style={styles.matchedText}>تم العثور على شخص! 🎉</Text>
                            <Text style={styles.matchedSubtext}>جاري بدء المكالمة...</Text>
                        </View>
                    )}
                    
                    {status === 'in_call' && (
                        <View style={styles.callContainer}>
                            <View style={styles.callAvatar}>
                                <MaterialCommunityIcons name="account" size={60} color="#fff" />
                            </View>
                            <Text style={styles.callName}>{matchedUser?.name || 'مجهول'}</Text>
                            <Text style={styles.callTimer}>{formatTime(timer)}</Text>
                            
                            <View style={styles.waveContainer}>
                                {[...Array(5)].map((_, i) => (
                                    <Animated.View
                                        key={i}
                                        style={[
                                            styles.waveBar,
                                            { height: 20 + Math.random() * 40 }
                                        ]}
                                    />
                                ))}
                            </View>
                            
                            <View style={styles.callActions}>
                                <TouchableOpacity style={styles.callActionBtn} onPress={likeUser}>
                                    <Ionicons name="heart" size={28} color="#FF4458" />
                                    <Text style={styles.callActionText}>إعجاب</Text>
                                </TouchableOpacity>
                                
                                <TouchableOpacity style={[styles.callActionBtn, styles.endCallBtn]} onPress={endCall}>
                                    <Ionicons name="call" size={28} color="#fff" />
                                </TouchableOpacity>
                                
                                <TouchableOpacity style={styles.callActionBtn}>
                                    <Ionicons name="chatbubble" size={28} color="#00897B" />
                                    <Text style={styles.callActionText}>رسالة</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}
                </View>

                {/* Main Action Button */}
                {status !== 'in_call' && (
                    <TouchableOpacity
                        style={[
                            styles.mainButton,
                            status === 'searching' && styles.mainButtonSearching,
                            !canAccessVoice && styles.mainButtonLocked
                        ]}
                        onPress={status === 'searching' ? stopSearching : startSearching}
                    >
                        <LinearGradient
                            colors={status === 'searching' ? ['#FF5252', '#D32F2F'] : ['#00897B', '#00695C']}
                            style={styles.mainButtonGradient}
                        >
                            {!canAccessVoice && <Ionicons name="lock-closed" size={30} color="#fff" style={styles.lockIcon} />}
                            <MaterialCommunityIcons 
                                name={status === 'searching' ? 'stop' : 'microphone'} 
                                size={50} 
                                color="#fff" 
                            />
                            <Text style={styles.mainButtonText}>
                                {status === 'searching' ? 'إيقاف البحث' : 'ابدأ البحث'}
                            </Text>
                        </LinearGradient>
                    </TouchableOpacity>
                )}

                {/* Upgrade Banner */}
                {!canAccessVoice && (
                    <TouchableOpacity 
                        style={styles.upgradeBanner}
                        onPress={() => router.push('/subscription')}
                    >
                        <Text style={styles.upgradeText}>🌟 قم بالترقية إلى Super VIP للوصول للبحث الصوتي</Text>
                    </TouchableOpacity>
                )}

                {/* Info */}
                <View style={styles.infoContainer}>
                    <Text style={styles.infoText}>
                        💡 البحث الصوتي يطابقك مع شخص عشوائي للتحدث
                    </Text>
                </View>
            </SafeAreaView>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    safeArea: { flex: 1 },
    
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
    
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    
    // Idle State
    idleContainer: { alignItems: 'center' },
    idleText: { 
        color: 'rgba(255,255,255,0.7)', 
        fontSize: 16, 
        textAlign: 'center',
        marginTop: 20,
        lineHeight: 24,
    },
    
    // Searching State
    searchingContainer: { alignItems: 'center' },
    pulseCircle: {
        width: 150,
        height: 150,
        borderRadius: 75,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    searchingText: { color: '#fff', fontSize: 24, fontWeight: 'bold', marginTop: 30 },
    searchingSubtext: { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: 10 },
    
    // Matched State
    matchedContainer: { alignItems: 'center' },
    matchedText: { color: '#fff', fontSize: 24, fontWeight: 'bold', marginTop: 20 },
    matchedSubtext: { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: 10 },
    
    // In Call State
    callContainer: { alignItems: 'center', width: '100%' },
    callAvatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    callName: { color: '#fff', fontSize: 28, fontWeight: 'bold', marginTop: 20 },
    callTimer: { color: 'rgba(255,255,255,0.7)', fontSize: 18, marginTop: 10 },
    
    waveContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        marginTop: 30,
        height: 60,
    },
    waveBar: {
        width: 8,
        backgroundColor: '#4CAF50',
        borderRadius: 4,
    },
    
    callActions: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        width: '100%',
        marginTop: 40,
        paddingHorizontal: 40,
    },
    callActionBtn: {
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.15)',
        padding: 15,
        borderRadius: 20,
        minWidth: 70,
    },
    callActionText: { color: '#fff', fontSize: 12, marginTop: 5 },
    endCallBtn: {
        backgroundColor: '#FF5252',
        width: 70,
        height: 70,
        borderRadius: 35,
        justifyContent: 'center',
        transform: [{ rotate: '135deg' }],
    },
    
    // Main Button
    mainButton: {
        marginHorizontal: 40,
        marginBottom: 20,
        borderRadius: 30,
        overflow: 'hidden',
    },
    mainButtonSearching: {},
    mainButtonLocked: { opacity: 0.7 },
    mainButtonGradient: {
        paddingVertical: 20,
        alignItems: 'center',
    },
    lockIcon: { position: 'absolute', top: 10, right: 20 },
    mainButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginTop: 10 },
    
    // Upgrade Banner
    upgradeBanner: {
        backgroundColor: '#FFD700',
        marginHorizontal: 20,
        marginBottom: 10,
        padding: 12,
        borderRadius: 10,
    },
    upgradeText: { color: '#333', fontWeight: '600', textAlign: 'center' },
    
    // Info
    infoContainer: {
        paddingHorizontal: 30,
        paddingBottom: 30,
    },
    infoText: {
        color: 'rgba(255,255,255,0.5)',
        fontSize: 12,
        textAlign: 'center',
    },
});

export default VoiceMatchScreen;
