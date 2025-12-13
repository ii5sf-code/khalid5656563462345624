import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, SafeAreaView, Dimensions } from 'react-native';
import { Ionicons, MaterialIcons, Feather, FontAwesome5 } from '@expo/vector-icons';
import { theme } from '../../../shared/theme/theme';
import { useAuthStore } from '../../auth/store/authStore';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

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

        {/* Profile Header (Large Image Style) */}
        <View style={styles.profileHeader}>
            <View style={styles.imageContainer}>
                {user?.avatar ? (
                     <Image source={{ uri: user.avatar }} style={styles.profileImage} />
                ) : (
                    <View style={styles.placeholderImage}>
                        <Text style={styles.placeholderText}>{user?.name?.[0]}</Text>
                    </View>
                )}
                
                {/* Overlay Info */}
                <View style={styles.overlayInfo}>
                    <Text style={styles.nameAge}>{user?.name}, {user?.age}</Text>
                    <View style={styles.locationRow}>
                         <Ionicons name="location-sharp" size={16} color="#fff" />
                         <Text style={styles.locationText}>{user?.city}, {user?.country}</Text>
                    </View>
                </View>
            </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionRow}>
             <TouchableOpacity style={styles.editButton} onPress={() => router.push('/profile/edit')}>
                 <Text style={styles.editButtonText}>Edit Profile</Text>
             </TouchableOpacity>
             <TouchableOpacity style={styles.settingsButton}>
                  <Ionicons name="settings-outline" size={24} color={theme.colors.textSecondary} />
             </TouchableOpacity>
        </View>

        {/* Bio Section */}
        {user?.bio && (
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>About Me</Text>
                <Text style={styles.bioText}>{user.bio}</Text>
            </View>
        )}

        {/* Faith Section */}
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Faith</Text>
            <View style={styles.tagsContainer}>
                <Tag icon="moon" text={user?.religion} />
                <Tag icon="book" text={user?.sect} />
                <Tag icon="pray" text={user?.practising_level} />
            </View>
        </View>

        {/* Lifestyle Section */}
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Lifestyle</Text>
            <View style={styles.tagsContainer}>
                <Tag icon="heart" text={user?.marital_status} />
                <Tag icon="smoking" text={`Smoking: ${user?.smoking || 'No'}`} />
                <Tag icon="wine-glass" text={`Drinking: ${user?.drinking || 'No'}`} />
            </View>
        </View>

        {/* Menu Items (Legacy) */}
        <View style={styles.menuList}>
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

const Tag = ({ icon, text }: { icon: string, text?: string }) => {
    if (!text) return null;
    return (
        <View style={styles.tag}>
             <FontAwesome5 name={icon} size={14} color={theme.colors.primary} style={{ marginRight: 8 }} />
             <Text style={styles.tagText}>{text}</Text>
        </View>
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
      marginBottom: 10,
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
  profileHeader: {
      paddingHorizontal: 16,
      marginBottom: 16,
  },
  imageContainer: {
      width: '100%',
      height: 400,
      borderRadius: 20,
      overflow: 'hidden',
      backgroundColor: '#f0f0f0',
      position: 'relative',
  },
  profileImage: {
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
  },
  placeholderImage: {
      width: '100%',
      height: '100%',
      backgroundColor: '#ddd',
      justifyContent: 'center',
      alignItems: 'center',
  },
  placeholderText: {
      fontSize: 80,
      color: '#aaa',
      fontWeight: 'bold',
  },
  overlayInfo: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      padding: 20,
      backgroundColor: 'rgba(0,0,0,0.3)', // Gradient would be better
  },
  nameAge: {
      fontSize: 28,
      fontWeight: 'bold',
      color: '#fff',
      marginBottom: 4,
  },
  locationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
  },
  locationText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: '500',
  },
  actionRow: {
      flexDirection: 'row',
      paddingHorizontal: 16,
      gap: 12,
      marginBottom: 24,
  },
  editButton: {
      flex: 1,
      backgroundColor: '#f0f0f0',
      padding: 12,
      borderRadius: 30,
      alignItems: 'center',
  },
  editButtonText: {
      fontWeight: '600',
      fontSize: 16,
  },
  settingsButton: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: '#f0f0f0',
      justifyContent: 'center',
      alignItems: 'center',
  },
  section: {
      paddingHorizontal: 20,
      marginBottom: 24,
  },
  sectionTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 12,
  },
  bioText: {
      fontSize: 16,
      color: theme.colors.textSecondary,
      lineHeight: 24,
  },
  tagsContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
  },
  tag: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.backgroundSecondary,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: theme.colors.border,
  },
  tagText: {
      fontSize: 14,
      color: theme.colors.text,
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
