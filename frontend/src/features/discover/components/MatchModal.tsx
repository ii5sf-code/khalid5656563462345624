import React from 'react';
import { View, Text, StyleSheet, Modal, Image, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../../shared/theme/theme';
import { User } from '../../../shared/types/user';
import { router } from 'expo-router';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface MatchModalProps {
    visible: boolean;
    matchedUser: User | null;
    currentUser: User | null;
    onClose: () => void;
}

export const MatchModal = ({ visible, matchedUser, currentUser, onClose }: MatchModalProps) => {
    if (!matchedUser || !currentUser) return null;

    const handleSendMessage = () => {
        onClose();
        router.push({
            pathname: `/chat/${matchedUser.id}`,
            params: { user: JSON.stringify(matchedUser) }
        });
    };

    const handleKeepSwiping = () => {
        onClose();
    };

    return (
        <Modal visible={visible} animationType="fade" transparent>
            <View style={styles.overlay}>
                <LinearGradient
                    colors={['rgba(212,175,55,0.95)', 'rgba(180,140,40,0.98)']}
                    style={styles.container}
                >
                    {/* Hearts Animation Area */}
                    <View style={styles.heartsContainer}>
                        <Text style={styles.heartEmoji}>💕</Text>
                    </View>

                    {/* Title */}
                    <Text style={styles.title}>تطابق!</Text>
                    <Text style={styles.subtitle}>أنتما أعجبتما ببعضكما</Text>

                    {/* Profile Images */}
                    <View style={styles.profilesContainer}>
                        <View style={styles.profileImageWrapper}>
                            <Image
                                source={{ uri: currentUser.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name)}&size=200&background=random` }}
                                style={styles.profileImage}
                            />
                        </View>
                        
                        <View style={styles.heartBadge}>
                            <Ionicons name="heart" size={28} color="#FF4458" />
                        </View>
                        
                        <View style={styles.profileImageWrapper}>
                            <Image
                                source={{ uri: matchedUser.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(matchedUser.name)}&size=200&background=random` }}
                                style={styles.profileImage}
                            />
                        </View>
                    </View>

                    {/* Matched User Name */}
                    <Text style={styles.matchedName}>{matchedUser.name}</Text>

                    {/* Action Buttons */}
                    <View style={styles.buttonsContainer}>
                        <TouchableOpacity style={styles.messageButton} onPress={handleSendMessage}>
                            <Ionicons name="chatbubble" size={22} color="#fff" />
                            <Text style={styles.messageButtonText}>أرسل رسالة</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.keepSwipingButton} onPress={handleKeepSwiping}>
                            <Text style={styles.keepSwipingText}>أكمل التصفح</Text>
                        </TouchableOpacity>
                    </View>
                </LinearGradient>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    container: {
        width: SCREEN_WIDTH * 0.9,
        borderRadius: 24,
        padding: 30,
        alignItems: 'center',
    },
    heartsContainer: {
        marginBottom: 10,
    },
    heartEmoji: {
        fontSize: 50,
    },
    title: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.9)',
        marginBottom: 30,
    },
    profilesContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    profileImageWrapper: {
        width: 100,
        height: 100,
        borderRadius: 50,
        borderWidth: 4,
        borderColor: '#fff',
        overflow: 'hidden',
    },
    profileImage: {
        width: '100%',
        height: '100%',
    },
    heartBadge: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: -15,
        zIndex: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 5,
    },
    matchedName: {
        fontSize: 24,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 30,
    },
    buttonsContainer: {
        width: '100%',
    },
    messageButton: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        paddingVertical: 16,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    messageButtonText: {
        color: theme.colors.primary,
        fontSize: 18,
        fontWeight: 'bold',
        marginLeft: 10,
    },
    keepSwipingButton: {
        paddingVertical: 14,
        alignItems: 'center',
    },
    keepSwipingText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '500',
    },
});
