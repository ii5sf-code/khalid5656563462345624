// Real-time Chat Service using Socket.IO
import { io, Socket } from 'socket.io-client';
import Constants from 'expo-constants';
import { api } from './api';

export interface ChatMessage {
    id: string;
    senderId: string;
    receiverId: string;
    content: string;
    timestamp: Date;
    status: 'sending' | 'sent' | 'delivered' | 'read';
}

export interface TypingIndicator {
    userId: string;
    isTyping: boolean;
}

type MessageCallback = (message: ChatMessage) => void;
type TypingCallback = (data: TypingIndicator) => void;
type ConnectionCallback = (connected: boolean) => void;

class RealTimeChatService {
    private socket: Socket | null = null;
    private token: string | null = null;
    private userId: string | null = null;
    private messageCallbacks: Map<string, MessageCallback[]> = new Map();
    private typingCallbacks: Map<string, TypingCallback[]> = new Map();
    private connectionCallbacks: ConnectionCallback[] = [];
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 5;

    // Initialize socket connection
    initialize(token: string, userId: string) {
        this.token = token;
        this.userId = userId;

        const backendUrl = Constants.expoConfig?.extra?.EXPO_BACKEND_URL || 'http://localhost:8001';
        
        this.socket = io(backendUrl, {
            auth: { token },
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionAttempts: this.maxReconnectAttempts,
            reconnectionDelay: 1000,
        });

        this.setupEventListeners();
    }

    private setupEventListeners() {
        if (!this.socket) return;

        // Connection events
        this.socket.on('connect', () => {
            console.log('Socket connected');
            this.reconnectAttempts = 0;
            this.notifyConnectionChange(true);
            
            // Join user's room
            if (this.userId) {
                this.socket?.emit('join', { userId: this.userId });
            }
        });

        this.socket.on('disconnect', () => {
            console.log('Socket disconnected');
            this.notifyConnectionChange(false);
        });

        this.socket.on('connect_error', (error) => {
            console.error('Socket connection error:', error);
            this.reconnectAttempts++;
        });

        // Message events
        this.socket.on('new_message', (message: ChatMessage) => {
            console.log('New message received:', message);
            this.notifyMessageReceived(message);
        });

        this.socket.on('message_sent', (message: ChatMessage) => {
            console.log('Message sent confirmation:', message);
            this.notifyMessageReceived(message);
        });

        this.socket.on('message_delivered', (data: { messageId: string }) => {
            console.log('Message delivered:', data.messageId);
        });

        this.socket.on('message_read', (data: { messageId: string; readBy: string }) => {
            console.log('Message read:', data);
        });

        // Typing events
        this.socket.on('typing_start', (data: TypingIndicator) => {
            this.notifyTyping({ ...data, isTyping: true });
        });

        this.socket.on('typing_stop', (data: TypingIndicator) => {
            this.notifyTyping({ ...data, isTyping: false });
        });

        // Online status
        this.socket.on('user_online', (userId: string) => {
            console.log('User online:', userId);
        });

        this.socket.on('user_offline', (userId: string) => {
            console.log('User offline:', userId);
        });
    }

    // Send message
    sendMessage(receiverId: string, content: string): Promise<ChatMessage | null> {
        return new Promise((resolve) => {
            if (!this.socket?.connected) {
                // Fallback to REST API
                this.sendMessageViaRest(receiverId, content).then(resolve);
                return;
            }

            const tempId = `temp_${Date.now()}`;
            const message: Partial<ChatMessage> = {
                id: tempId,
                senderId: this.userId!,
                receiverId,
                content,
                timestamp: new Date(),
                status: 'sending',
            };

            this.socket.emit('send_message', {
                receiverId,
                content,
            }, (response: { success: boolean; message?: ChatMessage; error?: string }) => {
                if (response.success && response.message) {
                    resolve(response.message);
                } else {
                    console.error('Send message error:', response.error);
                    // Fallback to REST
                    this.sendMessageViaRest(receiverId, content).then(resolve);
                }
            });
        });
    }

    // Fallback REST API send
    private async sendMessageViaRest(receiverId: string, content: string): Promise<ChatMessage | null> {
        try {
            const response = await api.post('/messages', {
                receiver_id: receiverId,
                content,
            }, {
                params: { token: this.token }
            });
            return response.data;
        } catch (error) {
            console.error('REST message send error:', error);
            return null;
        }
    }

    // Start typing indicator
    startTyping(receiverId: string) {
        this.socket?.emit('typing_start', { receiverId });
    }

    // Stop typing indicator
    stopTyping(receiverId: string) {
        this.socket?.emit('typing_stop', { receiverId });
    }

    // Mark messages as read
    markAsRead(messageIds: string[], senderId: string) {
        this.socket?.emit('mark_read', { messageIds, senderId });
    }

    // Subscribe to messages from a specific user
    subscribeToMessages(partnerId: string, callback: MessageCallback) {
        const key = partnerId;
        if (!this.messageCallbacks.has(key)) {
            this.messageCallbacks.set(key, []);
        }
        this.messageCallbacks.get(key)!.push(callback);
    }

    // Unsubscribe from messages
    unsubscribeFromMessages(partnerId: string, callback: MessageCallback) {
        const callbacks = this.messageCallbacks.get(partnerId);
        if (callbacks) {
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
    }

    // Subscribe to typing indicators
    subscribeToTyping(partnerId: string, callback: TypingCallback) {
        if (!this.typingCallbacks.has(partnerId)) {
            this.typingCallbacks.set(partnerId, []);
        }
        this.typingCallbacks.get(partnerId)!.push(callback);
    }

    // Subscribe to connection changes
    subscribeToConnection(callback: ConnectionCallback) {
        this.connectionCallbacks.push(callback);
    }

    // Notify message received
    private notifyMessageReceived(message: ChatMessage) {
        const partnerId = message.senderId === this.userId ? message.receiverId : message.senderId;
        const callbacks = this.messageCallbacks.get(partnerId);
        callbacks?.forEach(cb => cb(message));
        
        // Also notify general subscribers
        this.messageCallbacks.get('*')?.forEach(cb => cb(message));
    }

    // Notify typing
    private notifyTyping(data: TypingIndicator) {
        const callbacks = this.typingCallbacks.get(data.userId);
        callbacks?.forEach(cb => cb(data));
    }

    // Notify connection change
    private notifyConnectionChange(connected: boolean) {
        this.connectionCallbacks.forEach(cb => cb(connected));
    }

    // Check if connected
    isConnected(): boolean {
        return this.socket?.connected ?? false;
    }

    // Disconnect
    disconnect() {
        this.socket?.disconnect();
        this.socket = null;
        this.messageCallbacks.clear();
        this.typingCallbacks.clear();
        this.connectionCallbacks = [];
    }

    // Get online users (for presence)
    async getOnlineUsers(userIds: string[]): Promise<string[]> {
        return new Promise((resolve) => {
            if (!this.socket?.connected) {
                resolve([]);
                return;
            }
            
            this.socket.emit('get_online_users', { userIds }, (onlineUsers: string[]) => {
                resolve(onlineUsers);
            });
        });
    }
}

export const chatService = new RealTimeChatService();
export default chatService;
