// Identity Verification Service
import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';
import { api } from '../services/api';

export type VerificationStatus = 'none' | 'pending' | 'verified' | 'rejected';

export interface VerificationRequest {
    selfieUri: string;
    idCardUri: string;
}

class IdentityVerificationService {
    // Request verification
    async requestVerification(token: string): Promise<{ selfieUri: string; idCardUri: string } | null> {
        try {
            // Request permissions
            const { status } = await ImagePicker.requestCameraPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('خطأ', 'يجب السماح بالوصول للكاميرا للتحقق من الهوية');
                return null;
            }

            // Take selfie
            Alert.alert(
                '📸 التحقق من الهوية',
                'سيتم التقاط صورة سيلفي لك. تأكد من وجهك واضح في الكاميرا.',
                [{ text: 'متابعة' }]
            );

            const selfieResult = await ImagePicker.launchCameraAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
            });

            if (selfieResult.canceled) return null;
            const selfieUri = selfieResult.assets[0].uri;

            // Take ID photo
            Alert.alert(
                '🪪 صورة الهوية',
                'الآن قم بتصوير بطاقة الهوية أو جواز السفر.',
                [{ text: 'متابعة' }]
            );

            const idResult = await ImagePicker.launchCameraAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [16, 10],
                quality: 0.8,
            });

            if (idResult.canceled) return null;
            const idCardUri = idResult.assets[0].uri;

            return { selfieUri, idCardUri };
        } catch (error) {
            console.error('Verification error:', error);
            return null;
        }
    }

    // Submit verification
    async submitVerification(token: string, selfieUri: string, idCardUri: string): Promise<boolean> {
        try {
            // In production, upload images to server
            const response = await api.post('/verification/submit', {
                selfie_base64: await this.imageToBase64(selfieUri),
                id_card_base64: await this.imageToBase64(idCardUri),
            }, {
                params: { token }
            });

            Alert.alert(
                '✅ تم الإرسال',
                'تم إرسال طلب التحقق. سيتم مراجعته خلال 24-48 ساعة.',
            );

            return response.data.success;
        } catch (error) {
            console.error('Submit verification error:', error);
            Alert.alert('خطأ', 'فشل في إرسال طلب التحقق. حاول مرة أخرى.');
            return false;
        }
    }

    // Get verification status
    async getStatus(token: string): Promise<VerificationStatus> {
        try {
            const response = await api.get('/verification/status', {
                params: { token }
            });
            return response.data.status;
        } catch (error) {
            console.error('Get verification status error:', error);
            return 'none';
        }
    }

    // Convert image to base64
    private async imageToBase64(uri: string): Promise<string> {
        try {
            const response = await fetch(uri);
            const blob = await response.blob();
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result as string);
                reader.onerror = reject;
                reader.readAsDataURL(blob);
            });
        } catch (error) {
            console.error('Image to base64 error:', error);
            return '';
        }
    }
}

export const verificationService = new IdentityVerificationService();
export default verificationService;
