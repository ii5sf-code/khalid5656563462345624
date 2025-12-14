import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, SafeAreaView, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../../shared/theme/theme';
import { useAuthStore } from '../../auth/store/authStore';
import { api } from '../../../shared/services/api';
import { router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';

export const BlockedUsersScreen = () => {
    const { token } = useAuthStore();
    const [blockedUsers, setBlockedUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useFocusEffect(
        useCallback(() => {
            if (token) {
                fetchBlockedUsers();
            }
        }, [token])
    );

    const fetchBlockedUsers = async () => {
        if (!token) return;
        setLoading(true);
        try {
            const res = await api.get(`/users/blocked?token=${token}`);
            setBlockedUsers(res.data?.users || []);
        } catch (e) {
            console.error('Error fetching blocked users:', e);
        } finally {
            setLoading(false);
        }
    };

    const unblockUser = async (userId: string, userName: string) => {
        Alert.alert(
            'إلغاء الحظر',
            `هل تريد إلغاء حظر ${userName}؟`,
            [
                { text: 'إلغاء', style: 'cancel' },
                {
                    text: 'إلغاء الحظر',
                    onPress: async () => {
                        try {
                            await api.post(`/users/unblock?token=${token}`, { user_id: userId });
                            setBlockedUsers(prev => prev.filter(u => u.id !== userId));
                            Alert.alert('تم', 'تم إلغاء حظر المستخدم');
                        } catch (e) {
                            Alert.alert('خطأ', 'فشل في إلغاء الحظر');
                        }
                    }
                }
            ]
        );
    };

    const renderUserCard = ({ item }: { item: any }) => {
        return (
            <View style={styles.userCard}>
                <Image 
                    source={{ uri: item.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&size=100&background=random` }}
                    style={styles.userImage}
                />
                <View style={styles.userInfo}>
                    <Text style={styles.userName}>{item.name}</Text>
                </View>
                <TouchableOpacity 
                    style={styles.unblockButton}
                    onPress={() => unblockUser(item.id, item.name)}
                >
                    <Text style={styles.unblockText}>إلغاء الحظر</Text>
                </TouchableOpacity>
            </View>
        );
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color="#000" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>المحظورين</Text>
                    <View style={{ width: 40 }} />
                </View>
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>المحظورين 🚫</Text>
                <View style={{ width: 40 }} />
            </View>

            {blockedUsers.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Ionicons name="checkmark-circle-outline" size={80} color={theme.colors.textLight} />
                    <Text style={styles.emptyTitle}>لا يوجد محظورين</Text>
                    <Text style={styles.emptyText}>عندما تحظر شخصاً، سيظهر هنا</Text>
                </View>
            ) : (
                <FlatList
                    data={blockedUsers}
                    renderItem={renderUserCard}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
            )}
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
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    backButton: {
        padding: 8,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: theme.colors.text,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        padding: 15,
    },
    userCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 12,
        marginBottom: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    userImage: {
        width: 50,
        height: 50,
        borderRadius: 25,
        marginRight: 12,
    },
    userInfo: {
        flex: 1,
    },
    userName: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.text,
    },
    unblockButton: {
        backgroundColor: theme.colors.primaryLight,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
    },
    unblockText: {
        color: theme.colors.primary,
        fontWeight: '600',
        fontSize: 14,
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
        marginTop: 20,
    },
    emptyText: {
        fontSize: 15,
        color: theme.colors.textSecondary,
        textAlign: 'center',
        marginTop: 10,
    },
});
