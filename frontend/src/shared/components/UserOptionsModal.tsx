import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TouchableWithoutFeedback, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../theme/theme';
import { api } from '../services/api';
import { useAuthStore } from '../../features/auth/store/authStore';
import { router } from 'expo-router';

interface UserOptionsModalProps {
    visible: boolean;
    onClose: () => void;
    user: any;
    onBlock?: () => void;
    showChat?: boolean;
    showFavorite?: boolean;
}

export const UserOptionsModal = ({ 
    visible, 
    onClose, 
    user, 
    onBlock,
    showChat = true,
    showFavorite = true
}: UserOptionsModalProps) => {
    const { token } = useAuthStore();

    const handleBlock = () => {
        Alert.alert(
            'حظر المستخدم',
            `هل أنت متأكد من حظر ${user?.name}؟ لن تتمكن من رؤيته مرة أخرى.`,
            [
                { text: 'إلغاء', style: 'cancel' },
                {
                    text: 'حظر',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await api.post(`/users/block?token=${token}`, { user_id: user.id });
                            Alert.alert('تم', 'تم حظر المستخدم بنجاح');
                            onClose();
                            onBlock?.();
                        } catch (e) {
                            Alert.alert('خطأ', 'فشل في حظر المستخدم');
                        }
                    }
                }
            ]
        );
    };

    const handleReport = () => {
        Alert.alert(
            'الإبلاغ عن المستخدم',
            'اختر سبب الإبلاغ',
            [
                { text: 'إلغاء', style: 'cancel' },
                { 
                    text: 'صور غير لائقة', 
                    onPress: () => submitReport('صور غير لائقة')
                },
                { 
                    text: 'سلوك مسيء', 
                    onPress: () => submitReport('سلوك مسيء')
                },
                { 
                    text: 'حساب مزيف', 
                    onPress: () => submitReport('حساب مزيف')
                },
                { 
                    text: 'محتوى غير إسلامي', 
                    onPress: () => submitReport('محتوى غير إسلامي')
                },
            ]
        );
    };

    const submitReport = async (reason: string) => {
        try {
            await api.post(`/users/report?token=${token}`, { 
                user_id: user.id,
                reason: reason
            });
            Alert.alert('شكراً', 'تم إرسال البلاغ وسيتم مراجعته');
            onClose();
        } catch (e) {
            Alert.alert('خطأ', 'فشل في إرسال البلاغ');
        }
    };

    const handleAddFavorite = async () => {
        try {
            await api.post(`/favorites/add?token=${token}`, { user_id: user.id });
            Alert.alert('تم', 'تمت الإضافة للمفضلة');
            onClose();
        } catch (e) {
            Alert.alert('خطأ', 'فشل في الإضافة للمفضلة');
        }
    };

    const handleStartChat = () => {
        onClose();
        router.push({
            pathname: `/chat/${user.id}`,
            params: { user: JSON.stringify(user) }
        });
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <TouchableWithoutFeedback onPress={onClose}>
                <View style={styles.overlay}>
                    <TouchableWithoutFeedback>
                        <View style={styles.modal}>
                            <View style={styles.header}>
                                <Text style={styles.title}>{user?.name}</Text>
                                <TouchableOpacity onPress={onClose}>
                                    <Ionicons name="close" size={24} color="#666" />
                                </TouchableOpacity>
                            </View>

                            {showChat && (
                                <TouchableOpacity style={styles.option} onPress={handleStartChat}>
                                    <Ionicons name="chatbubble-outline" size={22} color={theme.colors.primary} />
                                    <Text style={styles.optionText}>إرسال رسالة</Text>
                                </TouchableOpacity>
                            )}

                            {showFavorite && (
                                <TouchableOpacity style={styles.option} onPress={handleAddFavorite}>
                                    <Ionicons name="star-outline" size={22} color="#FFD700" />
                                    <Text style={styles.optionText}>إضافة للمفضلة</Text>
                                </TouchableOpacity>
                            )}

                            <View style={styles.divider} />

                            <TouchableOpacity style={styles.option} onPress={handleReport}>
                                <Ionicons name="flag-outline" size={22} color="#FF9500" />
                                <Text style={styles.optionText}>إبلاغ</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={[styles.option, styles.dangerOption]} onPress={handleBlock}>
                                <Ionicons name="ban-outline" size={22} color="#FF3B30" />
                                <Text style={[styles.optionText, styles.dangerText]}>حظر</Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modal: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingBottom: 40,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: theme.colors.text,
    },
    option: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 18,
        paddingHorizontal: 20,
    },
    optionText: {
        fontSize: 16,
        marginLeft: 15,
        color: theme.colors.text,
    },
    divider: {
        height: 8,
        backgroundColor: '#f5f5f5',
    },
    dangerOption: {
        // borderTopWidth: 1,
        // borderTopColor: '#eee',
    },
    dangerText: {
        color: '#FF3B30',
    },
});
