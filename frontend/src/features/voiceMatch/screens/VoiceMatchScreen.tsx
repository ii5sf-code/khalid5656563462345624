import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Dimensions, ActivityIndicator, Image, Modal } from 'react-native';
import { useVoiceStore } from '../store/voiceStore';
import { theme } from '../../../shared/theme/theme';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, withSequence } from 'react-native-reanimated';
import { useAuthStore } from '../../auth/store/authStore';
import { SubscriptionTier, Preferences } from '../../../shared/types/user';
import { router } from 'expo-router';
import { FilterModal } from '../../discover/components/FilterModal';

const { width } = Dimensions.get('window');

// ... PulseCircle component ...
const PulseCircle = ({ delay = 0 }) => {
    const scale = useSharedValue(1);
    const opacity = useSharedValue(0.3);

    useEffect(() => {
        scale.value = withRepeat(
            withSequence(
                withTiming(1.5, { duration: 2000 }),
                withTiming(1, { duration: 0 }) 
            ),
            -1,
            false
        );
        opacity.value = withRepeat(
            withSequence(
                withTiming(0, { duration: 2000 }),
                withTiming(0.3, { duration: 0 }) 
            ),
            -1,
            false
        );
    }, []);

    const style = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
        opacity: opacity.value,
    }));

    return <Animated.View style={[styles.pulse, style]} />;
};

export const VoiceMatchScreen = () => {
    const { status, partner, duration, startSearch, endCall, tick } = useVoiceStore();
    const user = useAuthStore(state => state.user);
    const [muted, setMuted] = useState(false);
    
    // Filters
    const [showFilters, setShowFilters] = useState(false);
    const [filters, setFilters] = useState<Preferences>({
        age_min: 18,
        age_max: 50,
        preferred_religions: [],
        preferred_sects: [],
        preferred_countries: []
    });

    useEffect(() => {
        let interval: any;
        if (status === 'connected') {
            interval = setInterval(tick, 1000);
        }
        return () => clearInterval(interval);
    }, [status]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const handleStartSearch = () => {
        // Gate access logic
        const canAccess = user?.subscription_tier === SubscriptionTier.VIP || 
                          user?.subscription_tier === SubscriptionTier.SUPER_VIP ||
                          user?.is_trial; // Allow if trial active

        if (!canAccess) {
            router.push('/subscription');
            return;
        }
        
        startSearch();
    };

    if (status === 'idle') {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Voice Match</Text>
                    <TouchableOpacity style={styles.filterBtn} onPress={() => setShowFilters(true)}>
                        <Ionicons name="options" size={24} color={theme.colors.text} />
                    </TouchableOpacity>
                </View>

                <View style={styles.content}>
                    <View style={styles.heroSection}>
                        <LinearGradient colors={[theme.colors.primary, '#FF758C']} style={styles.heroIconCircle}>
                            <Ionicons name="mic" size={60} color="#fff" />
                        </LinearGradient>
                        <Text style={styles.title}>Speak First</Text>
                        <Text style={styles.subtitle}>
                            Connect instantly with someone new. Audio only, no video.
                        </Text>
                    </View>
                    
                    <View style={styles.rulesContainer}>
                        <Rule icon="shield-checkmark-outline" title="Safe & Secure" text="Respectful environment" />
                        <Rule icon="mic-off-outline" title="Private" text="No recording allowed" />
                        <Rule icon="time-outline" title="Quick Chat" text="3 min introductions" />
                    </View>

                    <TouchableOpacity style={styles.startButton} onPress={handleStartSearch}>
                        <LinearGradient 
                            colors={[theme.colors.primary, '#D91E48']}
                            start={{x:0, y:0}} end={{x:1, y:0}}
                            style={styles.gradientButton}
                        >
                            <Text style={styles.startButtonText}>
                                {(user?.subscription_tier === SubscriptionTier.BASIC && !user?.is_trial) ? "Upgrade to Start" : "Start Voice Match"}
                            </Text>
                            <Ionicons name="arrow-forward" size={24} color="#fff" />
                        </LinearGradient>
                    </TouchableOpacity>
                </View>

                <FilterModal 
                    visible={showFilters} 
                    onClose={() => setShowFilters(false)} 
                    filters={filters}
                    onApply={setFilters}
                />
            </SafeAreaView>
        );
    }

    if (status === 'searching') {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.searchingContainer}>
                    <View style={styles.pulseContainer}>
                        <PulseCircle />
                        <PulseCircle delay={1000} />
                        <View style={styles.searchingAvatar}>
                             <Text style={{fontSize: 40}}>👤</Text>
                        </View>
                    </View>
                    
                    <Text style={styles.searchingTitle}>Searching...</Text>
                    <Text style={styles.searchingSubtitle}>Finding someone compatible</Text>
                    
                    <TouchableOpacity style={styles.cancelButton} onPress={endCall}>
                        <Text style={styles.cancelText}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    if (status === 'connected' && partner) {
        return (
            <View style={styles.connectedContainer}>
                <LinearGradient colors={['#1F1F1F', '#0F0F0F']} style={styles.bgGradient} />
                
                <SafeAreaView style={styles.safeContent}>
                    {/* Header */}
                    <View style={styles.callHeader}>
                        <View style={styles.timerBadge}>
                            <View style={styles.recordingDot} />
                            <Text style={styles.timerText}>{formatTime(duration)}</Text>
                        </View>
                    </View>

                    {/* Main Content */}
                    <View style={styles.partnerSection}>
                        <View style={styles.partnerAvatarLarge}>
                             <Text style={{fontSize: 80}}>👤</Text>
                             <View style={styles.onlineIndicator} />
                        </View>
                        
                        <Text style={styles.partnerName}>{partner.name}, {partner.age}</Text>
                        <Text style={styles.partnerLocation}>
                            <Ionicons name="location-sharp" size={14} color="#ccc" /> {partner.city}, {partner.country}
                        </Text>
                        
                        <View style={styles.tagsRow}>
                             <View style={styles.darkTag}><Text style={styles.darkTagText}>{partner.religion}</Text></View>
                             <View style={styles.darkTag}><Text style={styles.darkTagText}>{partner.sect}</Text></View>
                        </View>
                    </View>

                    {/* Controls */}
                    <View style={styles.controlsSection}>
                        <View style={styles.controlsRow}>
                            <TouchableOpacity 
                                style={[styles.controlBtn, muted && styles.controlBtnActive]} 
                                onPress={() => setMuted(!muted)}
                            >
                                <Ionicons name={muted ? "mic-off" : "mic"} size={28} color="#fff" />
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.endCallBtn} onPress={endCall}>
                                <MaterialIcons name="call-end" size={36} color="#fff" />
                            </TouchableOpacity>
                            
                            <TouchableOpacity style={[styles.controlBtn, styles.likeBtn]}>
                                <Ionicons name="heart" size={28} color="#fff" />
                            </TouchableOpacity>
                        </View>
                        <Text style={styles.controlsHint}>Swipe up to report</Text>
                    </View>
                </SafeAreaView>
            </View>
        );
    }

    // Ended State
    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <View style={styles.endedIcon}>
                    <Ionicons name="checkmark-circle" size={80} color="#4CAF50" />
                </View>
                <Text style={styles.title}>Call Ended</Text>
                <Text style={styles.subtitle}>Hope you had a nice conversation!</Text>
                
                <TouchableOpacity style={styles.startButton} onPress={handleStartSearch}>
                    <LinearGradient 
                        colors={[theme.colors.primary, '#D91E48']}
                        style={styles.gradientButton}
                    >
                        <Text style={styles.startButtonText}>Find New Match</Text>
                    </LinearGradient>
                </TouchableOpacity>
                
                <TouchableOpacity onPress={() => useVoiceStore.setState({status: 'idle'})} style={{marginTop: 20}}>
                     <Text style={styles.secondaryButtonText}>Back to Home</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const Rule = ({icon, title, text}: {icon: any, title: string, text: string}) => (
    <View style={styles.ruleItem}>
        <View style={styles.ruleIcon}>
            <Ionicons name={icon} size={24} color={theme.colors.primary} />
        </View>
        <View>
            <Text style={styles.ruleTitle}>{title}</Text>
            <Text style={styles.ruleDesc}>{text}</Text>
        </View>
    </View>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 10,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: theme.colors.text,
    },
    filterBtn: {
        padding: 8,
        backgroundColor: '#F5F5F5',
        borderRadius: 12,
    },
    content: {
        flex: 1,
        padding: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    heroSection: {
        alignItems: 'center',
        marginBottom: 40,
    },
    heroIconCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        ...theme.shadows.medium,
    },
    title: {
        ...theme.typography.h1,
        marginBottom: 12,
        textAlign: 'center',
    },
    subtitle: {
        ...theme.typography.body,
        color: theme.colors.textSecondary,
        textAlign: 'center',
        paddingHorizontal: 20,
    },
    rulesContainer: {
        width: '100%',
        marginBottom: 40,
        backgroundColor: '#F8F9FA',
        padding: 20,
        borderRadius: 20,
        gap: 20,
    },
    ruleItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    ruleIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#FFEAF0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    ruleTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.text,
    },
    ruleDesc: {
        fontSize: 14,
        color: theme.colors.textSecondary,
    },
    startButton: {
        width: '100%',
        ...theme.shadows.medium,
    },
    gradientButton: {
        flexDirection: 'row',
        paddingVertical: 18,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
    },
    startButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    
    // Searching
    searchingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    pulseContainer: {
        width: 200,
        height: 200,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 40,
    },
    searchingAvatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#eee',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 2,
    },
    pulse: {
        position: 'absolute',
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: theme.colors.primary,
    },
    searchingTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    searchingSubtitle: {
        fontSize: 16,
        color: theme.colors.textSecondary,
    },
    cancelButton: {
        marginTop: 60,
        paddingHorizontal: 30,
        paddingVertical: 12,
        backgroundColor: '#F5F5F5',
        borderRadius: 20,
    },
    cancelText: {
        color: theme.colors.text,
        fontWeight: '600',
    },

    // Connected
    connectedContainer: {
        flex: 1,
    },
    bgGradient: {
        position: 'absolute',
        left: 0, right: 0, top: 0, bottom: 0,
    },
    safeContent: {
        flex: 1,
        justifyContent: 'space-between',
    },
    callHeader: {
        alignItems: 'center',
        paddingTop: 20,
    },
    timerBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.1)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        gap: 8,
    },
    recordingDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#FF4D4D',
    },
    timerText: {
        color: '#fff',
        fontWeight: '600',
        fontVariant: ['tabular-nums'],
    },
    partnerSection: {
        alignItems: 'center',
    },
    partnerAvatarLarge: {
        width: 160,
        height: 160,
        borderRadius: 80,
        backgroundColor: '#333',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 4,
        borderColor: 'rgba(255,255,255,0.1)',
        marginBottom: 24,
        position: 'relative',
    },
    onlineIndicator: {
        position: 'absolute',
        bottom: 10,
        right: 10,
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#4CAF50',
        borderWidth: 3,
        borderColor: '#1F1F1F',
    },
    partnerName: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
    },
    partnerLocation: {
        fontSize: 16,
        color: '#aaa',
        marginBottom: 20,
    },
    tagsRow: {
        flexDirection: 'row',
        gap: 10,
    },
    darkTag: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    darkTagText: {
        color: '#fff',
        fontSize: 14,
    },
    controlsSection: {
        paddingBottom: 50,
        paddingHorizontal: 30,
        alignItems: 'center',
    },
    controlsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        marginBottom: 20,
    },
    controlBtn: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'rgba(255,255,255,0.15)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    controlBtnActive: {
        backgroundColor: '#fff',
    },
    likeBtn: {
        backgroundColor: '#00C853',
    },
    endCallBtn: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#FF4D4D',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
        shadowColor: '#FF4D4D',
        shadowOffset: {width: 0, height: 4},
        shadowOpacity: 0.3,
    },
    controlsHint: {
        color: 'rgba(255,255,255,0.4)',
        fontSize: 12,
    },
    
    // Ended
    endedIcon: {
        marginBottom: 20,
    },
    secondaryButtonText: {
        fontSize: 16,
        color: theme.colors.textSecondary,
        fontWeight: '600',
    }
});
