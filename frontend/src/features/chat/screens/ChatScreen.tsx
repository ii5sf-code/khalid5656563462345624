import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, SafeAreaView, ActivityIndicator, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams, useGlobalSearchParams } from 'expo-router';
import { theme } from '../../../shared/theme/theme';
import { useAuthStore } from '../../auth/store/authStore';
import { api } from '../../../shared/services/api';
import { UserOptionsModal } from '../../../shared/components/UserOptionsModal';

interface Message {
    id: string;
    sender_id: string;
    receiver_id: string;
    content: string;
    timestamp: string;
}

export const ChatScreen = () => {
    const localParams = useLocalSearchParams();
    const globalParams = useGlobalSearchParams();
    const { user: currentUser, token } = useAuthStore();
    
    // Try to get userId from different sources
    const userId = localParams.userId as string || globalParams.userId as string;
    
    // Parse user data from params
    let otherUser: any = null;
    try {
        const userParam = localParams.user || globalParams.user;
        if (userParam) {
            otherUser = JSON.parse(userParam as string);
        }
    } catch (e) {
        console.log('Error parsing user:', e);
    }
    
    const targetUserId = otherUser?.id || userId;
    
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [showOptionsModal, setShowOptionsModal] = useState(false);
    const flatListRef = useRef<FlatList>(null);

    useEffect(() => {
        console.log('ChatScreen params:', { userId, targetUserId, otherUser: otherUser?.name });
        if (targetUserId && token) {
            fetchMessages();
            const interval = setInterval(fetchMessages, 5000);
            return () => clearInterval(interval);
        } else {
            setLoading(false);
        }
    }, [targetUserId, token]);

    const fetchMessages = async () => {
        if (!token || !targetUserId) {
            setLoading(false);
            return;
        }
        try {
            const res = await api.get(`/messages/${targetUserId}?token=${token}`);
            setMessages(res.data || []);
        } catch (e) {
            console.error('Error fetching messages:', e);
        } finally {
            setLoading(false);
        }
    };

    const sendMessage = async () => {
        if (!newMessage.trim() || !token || !targetUserId) return;
        
        setSending(true);
        try {
            const res = await api.post(`/messages?token=${token}`, {
                receiver_id: targetUserId,
                content: newMessage.trim()
            });
            setMessages(prev => [...prev, res.data]);
            setNewMessage('');
            flatListRef.current?.scrollToEnd({ animated: true });
        } catch (e) {
            console.error('Error sending message:', e);
        } finally {
            setSending(false);
        }
    };

    const formatTime = (timestamp: string) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    const renderMessage = ({ item }: { item: Message }) => {
        const isMe = item.sender_id === currentUser?.id;
        
        return (
            <View style={[styles.messageRow, isMe ? styles.messageRowMe : styles.messageRowOther]}>
                <View style={[styles.messageBubble, isMe ? styles.bubbleMe : styles.bubbleOther]}>
                    <Text style={[styles.messageText, isMe ? styles.textMe : styles.textOther]}>
                        {item.content}
                    </Text>
                    <Text style={[styles.messageTime, isMe ? styles.timeMe : styles.timeOther]}>
                        {formatTime(item.timestamp)}
                    </Text>
                </View>
            </View>
        );
    };

    if (!otherUser && !userId) {
        return (
            <SafeAreaView style={styles.container}>
                <Text>User not found</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                
                <TouchableOpacity 
                    style={styles.headerUser}
                    onPress={() => {
                        if (otherUser) {
                            router.push({
                                pathname: '/profile-view',
                                params: { user: JSON.stringify(otherUser) }
                            });
                        }
                    }}
                >
                    <Image
                        source={{ uri: otherUser?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(otherUser?.name || 'User')}&size=100&background=random` }}
                        style={styles.headerAvatar}
                    />
                    <View>
                        <Text style={styles.headerName}>{otherUser?.name || 'User'}</Text>
                        <Text style={styles.headerStatus}>اضغط لعرض الملف الشخصي</Text>
                    </View>
                </TouchableOpacity>
                
                <TouchableOpacity 
                    style={styles.optionsButton}
                    hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
                    onPress={() => setShowOptionsModal(true)}
                >
                    <Ionicons name="ellipsis-vertical" size={22} color="#000" />
                </TouchableOpacity>
            </View>

            {/* Messages */}
            <KeyboardAvoidingView 
                style={styles.chatContainer}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={90}
            >
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={theme.colors.primary} />
                    </View>
                ) : messages.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="chatbubbles-outline" size={60} color={theme.colors.textLight} />
                        <Text style={styles.emptyTitle}>ابدأ المحادثة</Text>
                        <Text style={styles.emptyText}>أرسل رسالة للتعرف على {otherUser?.name || 'هذا الشخص'}</Text>
                    </View>
                ) : (
                    <FlatList
                        ref={flatListRef}
                        data={messages}
                        renderItem={renderMessage}
                        keyExtractor={(item) => item.id}
                        contentContainerStyle={styles.messagesList}
                        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
                    />
                )}

                {/* Input */}
                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.input}
                        value={newMessage}
                        onChangeText={setNewMessage}
                        placeholder="اكتب رسالتك..."
                        placeholderTextColor={theme.colors.textLight}
                        multiline
                        maxLength={500}
                    />
                    <TouchableOpacity 
                        style={[styles.sendButton, (!newMessage.trim() || sending) && styles.sendButtonDisabled]}
                        onPress={sendMessage}
                        disabled={!newMessage.trim() || sending}
                    >
                        {sending ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <Ionicons name="send" size={20} color="#fff" />
                        )}
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>

            {/* Options Modal */}
            <UserOptionsModal
                visible={showOptionsModal}
                onClose={() => setShowOptionsModal(false)}
                user={otherUser}
                onBlock={() => router.back()}
                showChat={false}
                showFavorite={true}
            />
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
        paddingHorizontal: 10,
        paddingVertical: 12,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    backButton: {
        padding: 8,
    },
    optionsButton: {
        padding: 8,
    },
    headerUser: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: 8,
    },
    headerAvatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        marginRight: 12,
    },
    headerName: {
        fontSize: 17,
        fontWeight: '600',
        color: theme.colors.text,
    },
    headerStatus: {
        fontSize: 12,
        color: theme.colors.textSecondary,
        marginTop: 2,
    },
    chatContainer: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    emptyTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: theme.colors.text,
        marginTop: 16,
    },
    emptyText: {
        fontSize: 15,
        color: theme.colors.textSecondary,
        textAlign: 'center',
        marginTop: 8,
    },
    messagesList: {
        padding: 16,
    },
    messageRow: {
        marginBottom: 12,
    },
    messageRowMe: {
        alignItems: 'flex-end',
    },
    messageRowOther: {
        alignItems: 'flex-start',
    },
    messageBubble: {
        maxWidth: '80%',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
    },
    bubbleMe: {
        backgroundColor: theme.colors.primary,
        borderBottomRightRadius: 4,
    },
    bubbleOther: {
        backgroundColor: '#fff',
        borderBottomLeftRadius: 4,
    },
    messageText: {
        fontSize: 16,
        lineHeight: 22,
    },
    textMe: {
        color: '#fff',
    },
    textOther: {
        color: theme.colors.text,
    },
    messageTime: {
        fontSize: 11,
        marginTop: 4,
    },
    timeMe: {
        color: 'rgba(255,255,255,0.7)',
        textAlign: 'right',
    },
    timeOther: {
        color: theme.colors.textSecondary,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        paddingHorizontal: 12,
        paddingVertical: 10,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#eee',
    },
    input: {
        flex: 1,
        minHeight: 44,
        maxHeight: 120,
        backgroundColor: '#f5f5f5',
        borderRadius: 22,
        paddingHorizontal: 18,
        paddingVertical: 12,
        fontSize: 16,
        color: theme.colors.text,
        marginRight: 10,
    },
    sendButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: theme.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sendButtonDisabled: {
        backgroundColor: theme.colors.textLight,
    },
});
