import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Switch, Alert } from 'react-native';
import { theme } from '../../../shared/theme/theme';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuthStore } from '../../auth/store/authStore';
import { useLanguage } from '../../../shared/i18n/LanguageContext';

export const SettingsScreen = () => {
    const logout = useAuthStore(state => state.logout);
    const { language, setLanguage, t, isRTL } = useLanguage();

    const handleLogout = async () => {
        await logout();
        router.replace('/auth/login');
    };

    const toggleLanguage = () => {
        const newLang = language === 'en' ? 'ar' : 'en';
        setLanguage(newLang);
    };

    const alignStyle = { flexDirection: isRTL ? 'row-reverse' : 'row' } as const;
    const textAlignStyle = { textAlign: isRTL ? 'right' : 'left' } as const;

    return (
        <SafeAreaView style={styles.container}>
            <View style={[styles.header, alignStyle]}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name={isRTL ? "arrow-forward" : "arrow-back"} size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{t('settings')}</Text>
                <View style={{width: 24}} /> 
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                
                {/* Account Section */}
                <Text style={[styles.sectionTitle, textAlignStyle]}>{t('account')}</Text>
                <View style={styles.section}>
                    <TouchableOpacity style={[styles.row, alignStyle]} onPress={() => router.push('/profile/edit')}>
                         <Text style={styles.rowText}>{t('edit_profile')}</Text>
                         <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={20} color="#ccc" />
                    </TouchableOpacity>
                    
                    <TouchableOpacity style={[styles.row, alignStyle]} onPress={() => router.push('/subscription')}>
                         <Text style={styles.rowText}>Manage Subscription</Text>
                         <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={20} color="#ccc" />
                    </TouchableOpacity>

                    <View style={[styles.row, alignStyle]}>
                         <Text style={styles.rowText}>{t('language')} ({language.toUpperCase()})</Text>
                         <Switch 
                            value={language === 'ar'} 
                            onValueChange={toggleLanguage}
                            trackColor={{ false: "#767577", true: theme.colors.primary }}
                         />
                    </View>
                </View>

                {/* Safety Section */}
                <Text style={[styles.sectionTitle, textAlignStyle]}>{t('safety')}</Text>
                <View style={styles.section}>
                    <TouchableOpacity style={[styles.row, alignStyle]} onPress={() => Alert.alert("Blocked Users", "List of blocked users...")}>
                         <Text style={styles.rowText}>{t('blocked_users')}</Text>
                         <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={20} color="#ccc" />
                    </TouchableOpacity>
                </View>

                {/* Legal Section */}
                <Text style={[styles.sectionTitle, textAlignStyle]}>{t('legal')}</Text>
                <View style={styles.section}>
                    <TouchableOpacity style={[styles.row, alignStyle]} onPress={() => router.push('/settings/terms')}>
                         <Text style={styles.rowText}>{t('terms')}</Text>
                         <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={20} color="#ccc" />
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.row, alignStyle]} onPress={() => router.push('/settings/privacy')}>
                         <Text style={styles.rowText}>{t('privacy')}</Text>
                         <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={20} color="#ccc" />
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.row, alignStyle]} onPress={() => router.push('/settings/guidelines')}>
                         <Text style={styles.rowText}>{t('community')}</Text>
                         <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={20} color="#ccc" />
                    </TouchableOpacity>
                </View>

                {/* Logout */}
                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <Text style={styles.logoutText}>{t('logout')}</Text>
                </TouchableOpacity>

                <Text style={styles.versionText}>{t('app_version')}</Text>

            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.backgroundSecondary,
    },
    header: {
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        backgroundColor: theme.colors.background,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.border,
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    content: {
        padding: 20,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.textSecondary,
        marginBottom: 8,
        marginTop: 16,
        marginLeft: 4,
    },
    section: {
        backgroundColor: theme.colors.background,
        borderRadius: theme.borderRadius.m,
        overflow: 'hidden',
    },
    row: {
        padding: 16,
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    rowText: {
        fontSize: 16,
        color: theme.colors.text,
    },
    logoutButton: {
        marginTop: 30,
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: theme.borderRadius.m,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.colors.error,
    },
    logoutText: {
        color: theme.colors.error,
        fontWeight: 'bold',
        fontSize: 16,
    },
    versionText: {
        textAlign: 'center',
        color: '#999',
        marginTop: 20,
        fontSize: 12,
    },
});
