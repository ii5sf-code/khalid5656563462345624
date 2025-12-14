// Push Notification Service using Expo
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { api } from '../services/api';
import Constants from 'expo-constants';

// Configure notification behavior
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
    }),
});

export type NotificationType = 'new_message' | 'new_like' | 'new_match' | 'profile_view';

export interface PushNotificationData {
    type: NotificationType;
    title: string;
    body: string;
    data?: any;
}

class NotificationService {
    private expoPushToken: string | null = null;
    private notificationListener: any = null;
    private responseListener: any = null;
    
    // Initialize notifications
    async initialize(): Promise<string | null> {
        if (!Device.isDevice) {
            console.log('Push notifications only work on physical devices');
            return null;
        }
        
        try {
            // Get existing permissions
            const { status: existingStatus } = await Notifications.getPermissionsAsync();
            let finalStatus = existingStatus;
            
            // Request permission if not granted
            if (existingStatus !== 'granted') {
                const { status } = await Notifications.requestPermissionsAsync();
                finalStatus = status;
            }
            
            if (finalStatus !== 'granted') {
                console.log('Push notification permission not granted');
                return null;
            }
            
            // Get Expo push token
            const tokenData = await Notifications.getExpoPushTokenAsync({
                projectId: Constants.expoConfig?.extra?.eas?.projectId,
            });
            this.expoPushToken = tokenData.data;
            console.log('Expo Push Token:', this.expoPushToken);
            
            // Configure Android channel
            if (Platform.OS === 'android') {
                await Notifications.setNotificationChannelAsync('default', {
                    name: 'الإشعارات',
                    importance: Notifications.AndroidImportance.MAX,
                    vibrationPattern: [0, 250, 250, 250],
                    lightColor: '#00897B',
                });
            }
            
            return this.expoPushToken;
        } catch (error) {
            console.error('Error initializing notifications:', error);
            return null;
        }
    }
    
    // Register push token with backend
    async registerToken(userToken: string): Promise<boolean> {
        if (!this.expoPushToken) {
            await this.initialize();
        }
        
        if (!this.expoPushToken) return false;
        
        try {
            await api.post('/notifications/register', {
                push_token: this.expoPushToken,
                platform: Platform.OS,
            }, {
                params: { token: userToken }
            });
            return true;
        } catch (error) {
            console.error('Error registering push token:', error);
            return false;
        }
    }
    
    // Listen for incoming notifications
    setupListeners(onNotificationReceived?: (notification: Notifications.Notification) => void, 
                   onNotificationTapped?: (response: Notifications.NotificationResponse) => void) {
        // Listener for notifications received while app is in foreground
        this.notificationListener = Notifications.addNotificationReceivedListener(notification => {
            console.log('Notification received:', notification);
            onNotificationReceived?.(notification);
        });
        
        // Listener for when user taps on a notification
        this.responseListener = Notifications.addNotificationResponseReceivedListener(response => {
            console.log('Notification tapped:', response);
            onNotificationTapped?.(response);
        });
    }
    
    // Remove listeners
    removeListeners() {
        if (this.notificationListener) {
            Notifications.removeNotificationSubscription(this.notificationListener);
        }
        if (this.responseListener) {
            Notifications.removeNotificationSubscription(this.responseListener);
        }
    }
    
    // Schedule a local notification (for testing)
    async scheduleLocalNotification(notification: PushNotificationData, delay: number = 0) {
        await Notifications.scheduleNotificationAsync({
            content: {
                title: notification.title,
                body: notification.body,
                data: { ...notification.data, type: notification.type },
                sound: true,
            },
            trigger: delay > 0 ? { seconds: delay } : null,
        });
    }
    
    // Send notification to specific user (backend call)
    async sendToUser(targetUserId: string, notification: PushNotificationData, senderToken: string): Promise<boolean> {
        try {
            await api.post('/notifications/send', {
                target_user_id: targetUserId,
                title: notification.title,
                body: notification.body,
                data: notification.data,
                type: notification.type,
            }, {
                params: { token: senderToken }
            });
            return true;
        } catch (error) {
            console.error('Error sending notification:', error);
            return false;
        }
    }
    
    // Get notification badge count
    async getBadgeCount(): Promise<number> {
        return await Notifications.getBadgeCountAsync();
    }
    
    // Set notification badge count
    async setBadgeCount(count: number) {
        await Notifications.setBadgeCountAsync(count);
    }
    
    // Clear all notifications
    async clearAll() {
        await Notifications.dismissAllNotificationsAsync();
        await this.setBadgeCount(0);
    }
    
    // Helper: Create notification content based on type
    static createNotificationContent(type: NotificationType, data: any): PushNotificationData {
        switch (type) {
            case 'new_message':
                return {
                    type,
                    title: '💬 رسالة جديدة',
                    body: `${data.senderName}: ${data.messagePreview}`,
                    data: { userId: data.senderId },
                };
            case 'new_like':
                return {
                    type,
                    title: '❤️ إعجاب جديد',
                    body: `${data.likerName} أعجب بملفك الشخصي`,
                    data: { userId: data.likerId },
                };
            case 'new_match':
                return {
                    type,
                    title: '🎉 تطابق جديد!',
                    body: `أنت و ${data.matchName} متطابقان! ابدأ المحادثة الآن`,
                    data: { userId: data.matchId },
                };
            case 'profile_view':
                return {
                    type,
                    title: '👀 شاهد ملفك',
                    body: `${data.viewerName} شاهد ملفك الشخصي`,
                    data: { userId: data.viewerId },
                };
            default:
                return {
                    type: 'new_message',
                    title: 'إشعار',
                    body: 'لديك إشعار جديد',
                    data: {},
                };
        }
    }
}

export const notificationService = new NotificationService();
export default notificationService;
