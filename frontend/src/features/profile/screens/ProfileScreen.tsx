import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { Ionicons, MaterialIcons, Feather } from '@expo/vector-icons';
import { theme } from '../../../shared/theme/theme';
import { useAuthStore } from '../../auth/store/authStore';
import { router } from 'expo-router';

export const ProfileScreen = () => {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = async () => {
    await logout();
    router.replace('/auth/login');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header Tabs */}
        <View style={styles.headerTabs}>
            <View style={styles.headerTabItem}>
                 <Text style={[styles.headerTabText, styles.activeHeaderTabText]}>Menu</Text>
                 <View style={styles.activeDot} />
            </View>
            <View style={styles.headerTabItem}>
                 <Text style={styles.headerTabText}>Marriage</Text>
            </View>
        </View>

        {/* Top Header Actions */}
        <View style={styles.topActions}>
            <TouchableOpacity style={styles.iconButton}>
                <Ionicons name="notifications-outline" size={24} color={theme.colors.text} />
            </TouchableOpacity>
        </View>

        {/* Profile Section */}
        <View style={styles.profileSection}>
            <View style={styles.avatarContainer}>
                {/* Placeholder Avatar - could be user.avatar if available */}
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{user?.name?.[0] || 'K'}</Text>
                </View>
                <View style={styles.avatarBadge} />
            </View>
            <Text style={styles.profileName}>{user?.name || 'Guest'}</Text>
            <Text style={styles.profileHandle}>{user?.email || '@guest'}</Text>
            
            {/* Religion & Sect Badge */}
            {user?.religion && (
                <View style={styles.religionBadge}>
                    <Text style={styles.religionText}>
                        {user.religion} {user.sect ? `• ${user.sect}` : ''}
                    </Text>
                </View>
            )}

            <TouchableOpacity>
                <Text style={styles.viewProfileText}>View Profile</Text>
            </TouchableOpacity>
        </View>

        {/* Menu Items */}
        <View style={styles.menuList}>
            <MenuItem 
                icon={<Feather name="edit-2" size={22} color={theme.colors.text} />} 
                label="Edit Profile" 
            />
            <MenuItem 
                icon={<Feather name="bookmark" size={22} color={theme.colors.text} />} 
                label="Saved Posts" 
            />
            <MenuItem 
                icon={<Ionicons name="settings-outline" size={22} color={theme.colors.text} />} 
                label="Settings" 
            />
            <MenuItem 
                icon={<MaterialIcons name="security" size={22} color={theme.colors.text} />} 
                label="Help & Support" 
            />
             <MenuItem 
                icon={<Feather name="upload" size={22} color={theme.colors.text} />} 
                label="Invite Friends" 
            />
             <MenuItem 
                icon={<MaterialIcons name="logout" size={22} color={theme.colors.error} />} 
                label="Logout"
                onPress={handleLogout}
                textColor={theme.colors.error}
            />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const MenuItem = ({ icon, label, onPress, textColor }: { icon: any, label: string, onPress?: () => void, textColor?: string }) => (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
        <View style={styles.menuItemContent}>
            <View style={styles.menuIcon}>{icon}</View>
            <Text style={[styles.menuLabel, textColor ? { color: textColor } : {}]}>{label}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={theme.colors.border} />
    </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  headerTabs: {
      flexDirection: 'row',
      justifyContent: 'center',
      paddingTop: 10,
      gap: 20,
  },
  headerTabItem: {
      alignItems: 'center',
  },
  headerTabText: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.colors.textSecondary,
  },
  activeHeaderTabText: {
      color: theme.colors.text,
  },
  activeDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: theme.colors.primary,
      marginTop: 4,
  },
  topActions: {
      position: 'absolute',
      top: 10,
      left: 20,
      zIndex: 10,
  },
  iconButton: {
      padding: 4,
  },
  profileSection: {
      alignItems: 'center',
      marginTop: 30,
      marginBottom: 30,
  },
  avatarContainer: {
      position: 'relative',
      marginBottom: 12,
  },
  avatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: '#FFE4C4', 
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 3,
      borderColor: theme.colors.success,
  },
  avatarText: {
      fontSize: 32,
      fontWeight: 'bold',
      color: '#E65100',
  },
  avatarBadge: {
      position: 'absolute',
      bottom: 2,
      right: 2,
      width: 16,
      height: 16,
      borderRadius: 8,
      backgroundColor: theme.colors.success,
      borderWidth: 2,
      borderColor: theme.colors.white,
  },
  profileName: {
      fontSize: 22,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginBottom: 2,
  },
  profileHandle: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      marginBottom: 4,
  },
  religionBadge: {
      backgroundColor: theme.colors.backgroundSecondary,
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 12,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: theme.colors.border,
  },
  religionText: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      fontWeight: '500',
  },
  viewProfileText: {
      fontSize: 14,
      color: theme.colors.primary,
      fontWeight: '600',
  },
  menuList: {
      paddingHorizontal: 20,
  },
  menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
  },
  menuItemContent: {
      flexDirection: 'row',
      alignItems: 'center',
  },
  menuIcon: {
      marginRight: 16,
      width: 24,
      alignItems: 'center',
  },
  menuLabel: {
      fontSize: 16,
      color: theme.colors.text,
      fontWeight: '500',
  },
});
