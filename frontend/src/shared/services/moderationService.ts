// Content Moderation Service - Auto-ban system
import { api } from '../services/api';

// Bad words list (Arabic + English)
const BAD_WORDS = [
    // Arabic inappropriate words
    'كلمة_سيئة', 'شتيمة', 
    // English inappropriate words  
    'spam', 'scam', 'fake',
    // Contact info patterns (to prevent sharing outside app)
    'whatsapp', 'telegram', 'snapchat', 'instagram',
];

// Suspicious patterns
const SUSPICIOUS_PATTERNS = [
    /\+?\d{10,}/g,  // Phone numbers
    /[\w.-]+@[\w.-]+\.\w+/g,  // Emails
    /(wa\.me|t\.me|bit\.ly|tinyurl)/gi,  // Short URLs
];

export interface ModerationResult {
    isClean: boolean;
    violations: string[];
    severity: 'none' | 'low' | 'medium' | 'high';
    autoAction: 'none' | 'warn' | 'block_message' | 'ban';
}

class ContentModerationService {
    private warningCount: Map<string, number> = new Map();
    
    // Check text content
    checkContent(text: string, userId?: string): ModerationResult {
        const violations: string[] = [];
        let severity: ModerationResult['severity'] = 'none';
        
        const lowerText = text.toLowerCase();
        
        // Check bad words
        for (const word of BAD_WORDS) {
            if (lowerText.includes(word.toLowerCase())) {
                violations.push(`كلمة غير مسموحة: ${word}`);
                severity = 'medium';
            }
        }
        
        // Check suspicious patterns
        for (const pattern of SUSPICIOUS_PATTERNS) {
            if (pattern.test(text)) {
                violations.push('معلومات اتصال خارجية');
                severity = severity === 'none' ? 'low' : severity;
            }
        }
        
        // Check spam (repeated characters)
        if (/(.)\1{5,}/.test(text)) {
            violations.push('نص متكرر (سبام)');
            severity = 'low';
        }
        
        // Check message length
        if (text.length > 1000) {
            violations.push('رسالة طويلة جداً');
            severity = 'low';
        }
        
        // Determine auto action
        let autoAction: ModerationResult['autoAction'] = 'none';
        if (violations.length > 0) {
            if (userId) {
                const warnings = (this.warningCount.get(userId) || 0) + 1;
                this.warningCount.set(userId, warnings);
                
                if (warnings >= 5 || severity === 'high') {
                    autoAction = 'ban';
                } else if (warnings >= 3 || severity === 'medium') {
                    autoAction = 'block_message';
                } else {
                    autoAction = 'warn';
                }
            } else {
                autoAction = severity === 'high' ? 'ban' : 'warn';
            }
        }
        
        return {
            isClean: violations.length === 0,
            violations,
            severity,
            autoAction,
        };
    }
    
    // Check image (placeholder - would need AI service)
    async checkImage(imageUri: string): Promise<ModerationResult> {
        // In production, use Google Vision API or AWS Rekognition
        // to detect inappropriate content in images
        
        return {
            isClean: true,
            violations: [],
            severity: 'none',
            autoAction: 'none',
        };
    }
    
    // Report to backend
    async reportViolation(userId: string, violation: ModerationResult, token: string): Promise<void> {
        try {
            await api.post('/moderation/report', {
                user_id: userId,
                violations: violation.violations,
                severity: violation.severity,
                auto_action: violation.autoAction,
            }, {
                params: { token }
            });
        } catch (error) {
            console.error('Report violation error:', error);
        }
    }
    
    // Get user moderation status
    async getUserStatus(userId: string, token: string): Promise<{
        warnings: number;
        isBanned: boolean;
        banExpiry: string | null;
    }> {
        try {
            const response = await api.get(`/moderation/status/${userId}`, {
                params: { token }
            });
            return response.data;
        } catch (error) {
            console.error('Get moderation status error:', error);
            return { warnings: 0, isBanned: false, banExpiry: null };
        }
    }
    
    // Reset warnings (admin only)
    async resetWarnings(userId: string, adminToken: string): Promise<boolean> {
        try {
            await api.post(`/moderation/reset/${userId}`, {}, {
                params: { token: adminToken }
            });
            this.warningCount.delete(userId);
            return true;
        } catch (error) {
            console.error('Reset warnings error:', error);
            return false;
        }
    }
    
    // Clean text (remove bad content)
    cleanText(text: string): string {
        let cleaned = text;
        
        // Remove bad words
        for (const word of BAD_WORDS) {
            const regex = new RegExp(word, 'gi');
            cleaned = cleaned.replace(regex, '***');
        }
        
        // Remove phone numbers
        cleaned = cleaned.replace(/\+?\d{10,}/g, '[رقم محذوف]');
        
        // Remove emails
        cleaned = cleaned.replace(/[\w.-]+@[\w.-]+\.\w+/g, '[بريد محذوف]');
        
        return cleaned;
    }
}

export const moderationService = new ContentModerationService();
export default moderationService;
