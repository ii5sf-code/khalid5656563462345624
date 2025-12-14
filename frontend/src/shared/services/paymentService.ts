// Payment Service using Stripe
// To use: Set STRIPE_PUBLISHABLE_KEY in .env

import { Alert, Platform } from 'react-native';
import { api } from '../services/api';

export type PaymentPlan = 'basic_plus' | 'vip' | 'super_vip' | 'ban_skip';

export interface PaymentPrice {
    id: PaymentPlan;
    name: string;
    nameAr: string;
    priceAED: number;
    priceUSD: number;
    period: 'month' | 'once';
}

export const PAYMENT_PRICES: PaymentPrice[] = [
    { id: 'basic_plus', name: 'Basic Plus', nameAr: 'بيسك بلس', priceAED: 4, priceUSD: 0.99, period: 'month' },
    { id: 'vip', name: 'VIP', nameAr: 'VIP', priceAED: 10, priceUSD: 2.49, period: 'month' },
    { id: 'super_vip', name: 'Super VIP', nameAr: 'سوبر VIP', priceAED: 20, priceUSD: 4.99, period: 'month' },
    { id: 'ban_skip', name: 'Ban Skip', nameAr: 'تخطي الحظر', priceAED: 45, priceUSD: 9.99, period: 'once' },
];

class PaymentService {
    private stripePublishableKey: string | null = null;
    
    // Initialize Stripe (call this on app start)
    async initialize(publishableKey?: string) {
        if (publishableKey) {
            this.stripePublishableKey = publishableKey;
        }
        // Note: In production, fetch this from your backend
        console.log('Payment service initialized');
    }
    
    // Get price for a plan
    getPrice(planId: PaymentPlan, currency: 'AED' | 'USD' = 'USD'): number {
        const plan = PAYMENT_PRICES.find(p => p.id === planId);
        if (!plan) return 0;
        return currency === 'AED' ? plan.priceAED : plan.priceUSD;
    }
    
    // Create a payment intent (Backend call needed)
    async createPaymentIntent(planId: PaymentPlan, token: string): Promise<{ clientSecret: string } | null> {
        try {
            const response = await api.post('/payments/create-intent', {
                plan_id: planId,
            }, {
                params: { token }
            });
            return response.data;
        } catch (error) {
            console.error('Error creating payment intent:', error);
            return null;
        }
    }
    
    // Process payment (Mock implementation - replace with real Stripe)
    async processPayment(planId: PaymentPlan, token: string): Promise<boolean> {
        try {
            // In production, use Stripe SDK:
            // 1. Create PaymentIntent on backend
            // 2. Confirm payment with Stripe SDK
            // 3. Update user subscription on backend
            
            // Mock success for now
            Alert.alert(
                '💳 الدفع',
                'سيتم إضافة بوابة الدفع قريباً.\n\nللاختبار، سيتم ترقية حسابك مؤقتاً.',
                [
                    { text: 'حسناً', onPress: () => this.mockUpgrade(planId, token) }
                ]
            );
            
            return true;
        } catch (error) {
            console.error('Payment error:', error);
            return false;
        }
    }
    
    // Mock upgrade (for testing)
    private async mockUpgrade(planId: PaymentPlan, token: string) {
        try {
            await api.post('/payments/mock-upgrade', {
                plan_id: planId,
            }, {
                params: { token }
            });
            Alert.alert('✅ تم', 'تمت الترقية بنجاح!');
        } catch (error) {
            console.error('Mock upgrade error:', error);
        }
    }
    
    // Verify subscription status
    async verifySubscription(token: string): Promise<{ tier: string; isActive: boolean; expiresAt: string | null }> {
        try {
            const response = await api.get('/payments/subscription-status', {
                params: { token }
            });
            return response.data;
        } catch (error) {
            console.error('Error verifying subscription:', error);
            return { tier: 'Basic', isActive: false, expiresAt: null };
        }
    }
    
    // Cancel subscription
    async cancelSubscription(token: string): Promise<boolean> {
        try {
            await api.post('/payments/cancel', {}, { params: { token } });
            return true;
        } catch (error) {
            console.error('Error cancelling subscription:', error);
            return false;
        }
    }
}

export const paymentService = new PaymentService();
export default paymentService;
