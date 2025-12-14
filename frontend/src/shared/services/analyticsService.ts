// Analytics Service
import { Platform } from 'react-native';
import { api } from './api';

export type AnalyticsEvent = 
    | 'app_open'
    | 'screen_view'
    | 'login'
    | 'register'
    | 'swipe_like'
    | 'swipe_pass'
    | 'send_message'
    | 'view_profile'
    | 'add_favorite'
    | 'upgrade_subscription'
    | 'voice_match_start'
    | 'voice_match_end'
    | 'report_user'
    | 'block_user';

interface AnalyticsPayload {
    event: AnalyticsEvent;
    properties?: Record<string, any>;
    timestamp: Date;
    userId?: string;
    sessionId: string;
    platform: string;
    appVersion: string;
}

class AnalyticsService {
    private sessionId: string;
    private userId: string | null = null;
    private token: string | null = null;
    private eventQueue: AnalyticsPayload[] = [];
    private flushInterval: NodeJS.Timeout | null = null;
    private appVersion = '1.0.0';

    constructor() {
        this.sessionId = this.generateSessionId();
        this.startFlushInterval();
    }

    private generateSessionId(): string {
        return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    // Set user for tracking
    setUser(userId: string, token: string) {
        this.userId = userId;
        this.token = token;
        this.track('app_open');
    }

    // Clear user (on logout)
    clearUser() {
        this.userId = null;
        this.token = null;
        this.sessionId = this.generateSessionId();
    }

    // Track event
    track(event: AnalyticsEvent, properties?: Record<string, any>) {
        const payload: AnalyticsPayload = {
            event,
            properties,
            timestamp: new Date(),
            userId: this.userId || undefined,
            sessionId: this.sessionId,
            platform: Platform.OS,
            appVersion: this.appVersion,
        };

        this.eventQueue.push(payload);
        console.log(`📊 Analytics: ${event}`, properties);

        // Flush immediately for important events
        if (['login', 'register', 'upgrade_subscription', 'report_user'].includes(event)) {
            this.flush();
        }
    }

    // Track screen view
    trackScreen(screenName: string, params?: Record<string, any>) {
        this.track('screen_view', { screen_name: screenName, ...params });
    }

    // Track user engagement
    trackEngagement(action: string, duration?: number) {
        this.track('screen_view', { 
            action, 
            duration_seconds: duration,
            session_id: this.sessionId 
        });
    }

    // Start automatic flush interval
    private startFlushInterval() {
        this.flushInterval = setInterval(() => {
            if (this.eventQueue.length > 0) {
                this.flush();
            }
        }, 30000); // Flush every 30 seconds
    }

    // Flush events to server
    async flush(): Promise<void> {
        if (this.eventQueue.length === 0) return;

        const eventsToSend = [...this.eventQueue];
        this.eventQueue = [];

        try {
            await api.post('/analytics/events', {
                events: eventsToSend,
            }, {
                params: this.token ? { token: this.token } : undefined
            });
            console.log(`📊 Flushed ${eventsToSend.length} analytics events`);
        } catch (error) {
            // Re-add failed events to queue
            this.eventQueue = [...eventsToSend, ...this.eventQueue];
            console.error('Analytics flush error:', error);
        }
    }

    // Get session stats
    getSessionStats(): { sessionId: string; eventCount: number; duration: number } {
        return {
            sessionId: this.sessionId,
            eventCount: this.eventQueue.length,
            duration: Date.now() - parseInt(this.sessionId.split('_')[1]),
        };
    }

    // Cleanup
    destroy() {
        if (this.flushInterval) {
            clearInterval(this.flushInterval);
        }
        this.flush();
    }
}

export const analyticsService = new AnalyticsService();
export default analyticsService;
