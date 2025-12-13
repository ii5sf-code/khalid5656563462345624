import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, SafeAreaView, Dimensions, ActivityIndicator } from 'react-native';
import { useVoiceStore } from '../store/voiceStore';
import { theme } from '../../../shared/theme/theme';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export const VoiceMatchScreen = () => {
    const { status, partner, duration, startSearch, endCall, tick } = useVoiceStore();
    const [muted, setMuted] = useState(false);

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

    if (status === 'idle') {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.content}>
                    <View style={styles.iconContainer}>
                        <Ionicons name="mic-circle" size={120} color={theme.colors.primary} />
                    </View>
                    <Text style={styles.title}>Voice Match</Text>
                    <Text style={styles.subtitle}>
                        Connect instantly with a random person based on your preferences. Audio only, no video.
                    </Text>
                    
                    <View style={styles.rulesContainer}>
                        <Rule icon="shield-checkmark" text="Be respectful" />
                        <Rule icon="mic-off" text="No recording allowed" />
                        <Rule icon="time" text="3 min quick chats" />
                    </View>

                    <TouchableOpacity style={styles.startButton} onPress={startSearch}>
                        <Text style={styles.startButtonText}>Start Voice Match</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    if (status === 'searching') {
        return (
            <View style={styles.centeredContainer}>
                 <ActivityIndicator size="large" color={theme.colors.primary} style={{ transform: [{ scale: 1.5 }] }} />
                 <Text style={styles.searchingText}>Searching for a match...</Text>
                 <TouchableOpacity style={styles.cancelButton} onPress={endCall}>
                     <Text style={styles.cancelText}>Cancel</Text>
                 </TouchableOpacity>
            </View>
        );
    }

    if (status === 'connected' && partner) {
        return (
            <SafeAreaView style={[styles.container, styles.darkBg]}>
                <View style={styles.callContent}>
                     <Text style={styles.timer}>{formatTime(duration)}</Text>
                     
                     <View style={styles.partnerInfo}>
                        <View style={styles.partnerAvatar}>
                             <Text style={{fontSize: 60}}>👤</Text>
                        </View>
                        <Text style={styles.partnerName}>{partner.name}, {partner.age}</Text>
                        <Text style={styles.partnerLocation}>{partner.city}, {partner.country}</Text>
                        
                        <View style={styles.tagsRow}>
                             <Tag text={partner.religion} />
                             <Tag text={partner.sect} />
                        </View>
                     </View>

                     <View style={styles.controls}>
                          <TouchableOpacity style={styles.controlBtn} onPress={() => setMuted(!muted)}>
                               <Ionicons name={muted ? "mic-off" : "mic"} size={32} color="#fff" />
                          </TouchableOpacity>

                          <TouchableOpacity style={[styles.controlBtn, styles.endBtn]} onPress={endCall}>
                               <MaterialIcons name="call-end" size={36} color="#fff" />
                          </TouchableOpacity>
                          
                          <TouchableOpacity style={[styles.controlBtn, {backgroundColor: '#4CAF50'}]}>
                               <Ionicons name="heart" size={32} color="#fff" />
                          </TouchableOpacity>
                     </View>
                </View>
            </SafeAreaView>
        );
    }

    // Ended
    return (
        <View style={styles.centeredContainer}>
            <Text style={styles.title}>Call Ended</Text>
            <Text style={styles.subtitle}>How was your chat?</Text>
            
            <View style={{flexDirection: 'row', gap: 20, marginVertical: 30}}>
                 <TouchableOpacity style={[styles.controlBtn, {backgroundColor: '#eee'}]}>
                      <Ionicons name="thumbs-down" size={30} color="#666" />
                 </TouchableOpacity>
                 <TouchableOpacity style={[styles.controlBtn, {backgroundColor: '#4CAF50'}]}>
                      <Ionicons name="thumbs-up" size={30} color="#fff" />
                 </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.startButton} onPress={startSearch}>
                <Text style={styles.startButtonText}>Find New Match</Text>
            </TouchableOpacity>
            
            <TouchableOpacity onPress={() => useVoiceStore.setState({status: 'idle'})} style={{marginTop: 20}}>
                 <Text style={{color: theme.colors.textSecondary}}>Back to Home</Text>
            </TouchableOpacity>
        </View>
    );
};

const Rule = ({icon, text}: {icon: any, text: string}) => (
    <View style={styles.rule}>
        <Ionicons name={icon} size={24} color={theme.colors.primary} />
        <Text style={styles.ruleText}>{text}</Text>
    </View>
);

const Tag = ({text}: {text: string}) => (
    <View style={styles.tag}>
        <Text style={styles.tagText}>{text}</Text>
    </View>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    darkBg: {
        backgroundColor: '#1a1a1a',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 30,
    },
    centeredContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.colors.background,
    },
    iconContainer: {
        marginBottom: 30,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 10,
        color: theme.colors.text,
    },
    subtitle: {
        fontSize: 16,
        color: theme.colors.textSecondary,
        textAlign: 'center',
        marginBottom: 40,
        lineHeight: 24,
    },
    rulesContainer: {
        width: '100%',
        gap: 20,
        marginBottom: 50,
    },
    rule: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
        backgroundColor: theme.colors.backgroundSecondary,
        padding: 15,
        borderRadius: 12,
    },
    ruleText: {
        fontSize: 16,
        fontWeight: '500',
    },
    startButton: {
        width: '100%',
        backgroundColor: theme.colors.primary,
        padding: 18,
        borderRadius: 30,
        alignItems: 'center',
    },
    startButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    searchingText: {
        marginTop: 20,
        fontSize: 18,
        color: theme.colors.textSecondary,
    },
    cancelButton: {
        marginTop: 40,
        padding: 10,
    },
    cancelText: {
        color: theme.colors.error,
        fontSize: 16,
    },
    callContent: {
        flex: 1,
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 50,
    },
    timer: {
        fontSize: 24,
        color: '#fff',
        fontWeight: '600',
    },
    partnerInfo: {
        alignItems: 'center',
    },
    partnerAvatar: {
        width: 150,
        height: 150,
        borderRadius: 75,
        backgroundColor: '#333',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        borderWidth: 3,
        borderColor: '#4CAF50', // Online indicator
    },
    partnerName: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 5,
    },
    partnerLocation: {
        fontSize: 16,
        color: '#ccc',
        marginBottom: 15,
    },
    tagsRow: {
        flexDirection: 'row',
        gap: 10,
    },
    tag: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 15,
    },
    tagText: {
        color: '#fff',
    },
    controls: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 30,
    },
    controlBtn: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    endBtn: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#FF4D4D',
    },
});
