// RevenueCat Payment Service
// Setup: Create account at https://www.revenuecat.com
// Then add your API keys below

import Purchases, { 
    PurchasesPackage, 
    CustomerInfo, 
    PurchasesOffering,
    LOG_LEVEL 
} from 'react-native-purchases';
import { Platform, Alert } from 'react-native';
import { api } from './api';

// ⚠️ Replace with your RevenueCat API keys
const REVENUECAT_API_KEY_APPLE = 'YOUR_REVENUECAT_APPLE_API_KEY';
const REVENUECAT_API_KEY_GOOGLE = 'YOUR_REVENUECAT_GOOGLE_API_KEY';

// Product IDs (must match App Store Connect / Google Play Console)
export const PRODUCT_IDS = {
    BASIC_PLUS_MONTHLY: 'basic_plus_monthly',
    VIP_MONTHLY: 'vip_monthly',
    SUPER_VIP_MONTHLY: 'super_vip_monthly',
    BAN_SKIP: 'ban_skip',
};

// Entitlement IDs (set in RevenueCat dashboard)
export const ENTITLEMENTS = {
    BASIC_PLUS: 'basic_plus',
    VIP: 'vip',
    SUPER_VIP: 'super_vip',
};

export type SubscriptionTier = 'Basic' | 'Basic_Plus' | 'VIP' | 'Super_VIP';

export interface SubscriptionStatus {
    tier: SubscriptionTier;
    isActive: boolean;
    willRenew: boolean;
    expirationDate: Date | null;
    isTrial: boolean;
}

class RevenueCatService {
    private isInitialized = false;
    private userId: string | null = null;

    // Initialize RevenueCat SDK
    async initialize(userId?: string): Promise<void> {
        if (this.isInitialized) return;

        try {
            // Set log level for debugging (remove in production)
            Purchases.setLogLevel(LOG_LEVEL.DEBUG);

            // Configure with platform-specific API key
            const apiKey = Platform.OS === 'ios' 
                ? REVENUECAT_API_KEY_APPLE 
                : REVENUECAT_API_KEY_GOOGLE;

            await Purchases.configure({ apiKey });

            // Login user if provided
            if (userId) {
                await this.login(userId);
            }

            this.isInitialized = true;
            console.log('✅ RevenueCat initialized');
        } catch (error) {
            console.error('❌ RevenueCat initialization error:', error);
            throw error;
        }
    }

    // Login user to RevenueCat
    async login(userId: string): Promise<CustomerInfo> {
        try {
            this.userId = userId;
            const { customerInfo } = await Purchases.logIn(userId);
            console.log('✅ User logged in to RevenueCat:', userId);
            return customerInfo;
        } catch (error) {
            console.error('❌ RevenueCat login error:', error);
            throw error;
        }
    }

    // Logout user
    async logout(): Promise<void> {
        try {
            await Purchases.logOut();
            this.userId = null;
            console.log('✅ User logged out from RevenueCat');
        } catch (error) {
            console.error('❌ RevenueCat logout error:', error);
        }
    }

    // Get available packages/products
    async getOfferings(): Promise<PurchasesOffering | null> {
        try {
            const offerings = await Purchases.getOfferings();
            
            if (offerings.current) {
                console.log('✅ Offerings loaded:', offerings.current.identifier);
                return offerings.current;
            }
            
            console.log('⚠️ No current offering found');
            return null;
        } catch (error) {
            console.error('❌ Error fetching offerings:', error);
            return null;
        }
    }

    // Purchase a package
    async purchasePackage(pkg: PurchasesPackage): Promise<{ success: boolean; customerInfo?: CustomerInfo; error?: string }> {
        try {
            const { customerInfo } = await Purchases.purchasePackage(pkg);
            
            console.log('✅ Purchase successful');
            
            // Sync with backend
            await this.syncSubscriptionWithBackend(customerInfo);
            
            return { success: true, customerInfo };
        } catch (error: any) {
            if (error.userCancelled) {
                console.log('⚠️ User cancelled purchase');
                return { success: false, error: 'cancelled' };
            }
            
            console.error('❌ Purchase error:', error);
            return { success: false, error: error.message };
        }
    }

    // Restore purchases
    async restorePurchases(): Promise<{ success: boolean; customerInfo?: CustomerInfo; error?: string }> {
        try {
            const customerInfo = await Purchases.restorePurchases();
            
            console.log('✅ Purchases restored');
            
            // Sync with backend
            await this.syncSubscriptionWithBackend(customerInfo);
            
            Alert.alert('✅ تم', 'تم استعادة المشتريات بنجاح');
            
            return { success: true, customerInfo };
        } catch (error: any) {
            console.error('❌ Restore error:', error);
            Alert.alert('خطأ', 'فشل في استعادة المشتريات');
            return { success: false, error: error.message };
        }
    }

    // Get current subscription status
    async getSubscriptionStatus(): Promise<SubscriptionStatus> {
        try {
            const customerInfo = await Purchases.getCustomerInfo();
            
            // Check entitlements
            const entitlements = customerInfo.entitlements.active;
            
            let tier: SubscriptionTier = 'Basic';
            let isActive = false;
            let expirationDate: Date | null = null;
            let isTrial = false;

            if (entitlements[ENTITLEMENTS.SUPER_VIP]) {
                tier = 'Super_VIP';
                isActive = true;
                expirationDate = entitlements[ENTITLEMENTS.SUPER_VIP].expirationDate 
                    ? new Date(entitlements[ENTITLEMENTS.SUPER_VIP].expirationDate)
                    : null;
                isTrial = entitlements[ENTITLEMENTS.SUPER_VIP].periodType === 'TRIAL';
            } else if (entitlements[ENTITLEMENTS.VIP]) {
                tier = 'VIP';
                isActive = true;
                expirationDate = entitlements[ENTITLEMENTS.VIP].expirationDate
                    ? new Date(entitlements[ENTITLEMENTS.VIP].expirationDate)
                    : null;
                isTrial = entitlements[ENTITLEMENTS.VIP].periodType === 'TRIAL';
            } else if (entitlements[ENTITLEMENTS.BASIC_PLUS]) {
                tier = 'Basic_Plus';
                isActive = true;
                expirationDate = entitlements[ENTITLEMENTS.BASIC_PLUS].expirationDate
                    ? new Date(entitlements[ENTITLEMENTS.BASIC_PLUS].expirationDate)
                    : null;
            }

            const willRenew = customerInfo.entitlements.active[tier.toLowerCase()]?.willRenew ?? false;

            return {
                tier,
                isActive,
                willRenew,
                expirationDate,
                isTrial,
            };
        } catch (error) {
            console.error('❌ Error getting subscription status:', error);
            return {
                tier: 'Basic',
                isActive: false,
                willRenew: false,
                expirationDate: null,
                isTrial: false,
            };
        }
    }

    // Check if user has specific entitlement
    async hasEntitlement(entitlementId: string): Promise<boolean> {
        try {
            const customerInfo = await Purchases.getCustomerInfo();
            return !!customerInfo.entitlements.active[entitlementId];
        } catch (error) {
            console.error('❌ Error checking entitlement:', error);
            return false;
        }
    }

    // Sync subscription with backend
    private async syncSubscriptionWithBackend(customerInfo: CustomerInfo): Promise<void> {
        try {
            const status = await this.getSubscriptionStatus();
            
            // Update backend with subscription info
            // This ensures your backend knows the user's subscription status
            await api.post('/subscription/sync', {
                user_id: this.userId,
                tier: status.tier,
                is_active: status.isActive,
                expiration_date: status.expirationDate?.toISOString(),
                is_trial: status.isTrial,
            });
            
            console.log('✅ Subscription synced with backend');
        } catch (error) {
            console.error('❌ Error syncing subscription:', error);
        }
    }

    // Listen for subscription changes
    addCustomerInfoUpdateListener(callback: (customerInfo: CustomerInfo) => void): void {
        Purchases.addCustomerInfoUpdateListener(callback);
    }

    // Get customer info
    async getCustomerInfo(): Promise<CustomerInfo | null> {
        try {
            return await Purchases.getCustomerInfo();
        } catch (error) {
            console.error('❌ Error getting customer info:', error);
            return null;
        }
    }

    // Present code redemption sheet (iOS only)
    async presentCodeRedemptionSheet(): Promise<void> {
        if (Platform.OS === 'ios') {
            try {
                await Purchases.presentCodeRedemptionSheet();
            } catch (error) {
                console.error('❌ Error presenting code redemption:', error);
            }
        }
    }
}

export const revenueCatService = new RevenueCatService();
export default revenueCatService;
