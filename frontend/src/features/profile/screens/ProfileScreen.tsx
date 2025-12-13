import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, SafeAreaView, Dimensions, Platform } from 'react-native';
import { Ionicons, MaterialIcons, Feather, FontAwesome5 } from '@expo/vector-icons';
import { theme } from '../../../shared/theme/theme';
import { useAuthStore } from '../../auth/store/authStore';
import { router } from 'expo-router';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export const ProfileScreen = () => {
  const user = useAuthStore((state) => state.user);
  const { t, isRTL } = useLanguage();

  const alignStyle = { flexDirection: isRTL ? 'row-reverse' : 'row' } as const;
  const textAlignStyle = { textAlign: isRTL ? 'right' : 'left' } as const;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Header Image */}
        <View style={styles.headerContainer}>
            <View style={styles.imageWrapper}>
                {user?.avatar ? (
                     <Image source={{ uri: user.avatar }} style={styles.profileImage} />
                ) : (
                    <View style={styles.placeholderImage}>
                        <Text style={styles.placeholderText}>{user?.name?.[0]}</Text>
                    </View>
                )}
                
                {/* Gradient Overlay */}
                <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.7)']}
                    style={styles.gradient}
                >
                    <View style={[styles.headerInfo, { alignItems: isRTL ? 'flex-end' : 'flex-start' }]}>
                        <Text style={styles.name}>{user?.name}, {user?.age}</Text>
                        <View style={[styles.locationRow, alignStyle]}>
                             <Ionicons name="location-sharp" size={16} color="rgba(255,255,255,0.9)" />
                             <Text style={styles.location}>{user?.city}, {user?.country}</Text>
                        </View>
                    </View>
                </LinearGradient>
            </View>
            
            {/* Floating Action Button for Edit */}
            <TouchableOpacity style={styles.fab} onPress={() => router.push('/profile/edit')}>
                <MaterialIcons name="edit" size={24} color="#fff" />
            </TouchableOpacity>
        </View>

        {/* Content */}
        <View style={styles.contentBody}>
            
            {/* Bio */}
            {user?.bio && (
                <View style={styles.section}>
                    <View style={[styles.sectionHeader, alignStyle]}>
                        <Ionicons name="person-circle-outline" size={24} color={theme.colors.primary} />
                        <Text style={styles.sectionTitle}>{t('about_me')}</Text>
                    </View>
                    <Text style={[styles.bioText, textAlignStyle]}>{user.bio}</Text>
                </View>
            )}

            {/* Faith Tags */}
            <View style={styles.section}>
                <View style={[styles.sectionHeader, alignStyle]}>
                    <FontAwesome5 name="moon" size={20} color={theme.colors.primary} />
                    <Text style={styles.sectionTitle}>{t('faith')}</Text>
                </View>
                <View style={[styles.chipContainer, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                    <Chip text={user?.religion} />
                    <Chip text={user?.sect} />
                    <Chip text={user?.practising_level} variant="outline" />
                </View>
            </View>

            {/* Lifestyle Tags */}
            <View style={styles.section}>
                <View style={[styles.sectionHeader, alignStyle]}>
                    <MaterialIcons name="local-cafe" size={22} color={theme.colors.primary} />
                    <Text style={styles.sectionTitle}>{t('lifestyle')}</Text>
                </View>
                <View style={[styles.chipContainer, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                    <Chip text={user?.marital_status} />
                    {user?.smoking !== 'No' && <Chip text={`Smoking: ${user?.smoking}`} variant="outline" />}
                    {user?.drinking !== 'No' && <Chip text={`Drinking: ${user?.drinking}`} variant="outline" />}
                </View>
            </View>

            {/* Menu Links */}
            <View style={styles.menuContainer}>
                <MenuLink 
                    icon="settings-outline" 
                    label={t('settings')} 
                    onPress={() => router.push('/settings')} 
                    isRTL={isRTL} 
                />
                <MenuLink 
                    icon="help-circle-outline" 
                    label={t('help_support')} 
                    isRTL={isRTL} 
                />
                <MenuLink 
                    icon="share-social-outline" 
                    label={t('invite_friends')} 
                    isRTL={isRTL} 
                />
            </View>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const Chip = ({ text, variant = 'filled' }: { text?: string, variant?: 'filled' | 'outline' }) => {
    if (!text) return null;
    return (
        <View style={[styles.chip, variant === 'outline' && styles.chipOutline]}>
            <Text style={[styles.chipText, variant === 'outline' && styles.chipTextOutline]}>{text}</Text>
        </View>
    );
}

const MenuLink = ({ icon, label, onPress, isRTL }: { icon: any, label: string, onPress?: () => void, isRTL: boolean }) => (
    <TouchableOpacity style={[styles.menuLink, { flexDirection: isRTL ? 'row-reverse' : 'row' }]} onPress={onPress}>
        <View style={[styles.menuLinkContent, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <View style={styles.iconBox}>
                <Ionicons name={icon} size={22} color={theme.colors.text} />
            </View>
            <Text style={styles.menuLabel}>{label}</Text>
        </View>
        <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={20} color="#ccc" />
    </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  headerContainer: {
      position: 'relative',
      marginBottom: 20,
  },
  imageWrapper: {
      width: '100%',
      height: 380,
      backgroundColor: '#f0f0f0',
  },
  profileImage: {
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
  },
  placeholderImage: {
      width: '100%',
      height: '100%',
      backgroundColor: '#E0E0E0',
      justifyContent: 'center',
      alignItems: 'center',
  },
  placeholderText: {
      fontSize: 80,
      color: '#BDBDBD',
      fontWeight: 'bold',
  },
  gradient: {
      position: 'absolute',
      left: 0, right: 0, bottom: 0,
      height: 150,
      justifyContent: 'flex-end',
      padding: 20,
  },
  headerInfo: {
      marginBottom: 10,
  },
  name: {
      fontSize: 32,
      fontWeight: 'bold',
      color: '#fff',
      marginBottom: 4,
      textShadowColor: 'rgba(0,0,0,0.3)',
      textShadowOffset: {width: 0, height: 1},
      textShadowRadius: 4,
  },
  locationRow: {
      alignItems: 'center',
      gap: 6,
  },
  location: {
      fontSize: 16,
      color: 'rgba(255,255,255,0.95)',
      fontWeight: '500',
  },
  fab: {
      position: 'absolute',
      bottom: -20,
      right: 20,
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: theme.colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      elevation: 6,
      shadowColor: theme.colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      borderWidth: 4,
      borderColor: '#fff',
  },
  contentBody: {
      paddingHorizontal: 20,
      paddingTop: 10,
  },
  section: {
      marginBottom: 30,
  },
  sectionHeader: {
      alignItems: 'center',
      marginBottom: 12,
      gap: 10,
  },
  sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.colors.text,
  },
  bioText: {
      fontSize: 16,
      color: theme.colors.textSecondary,
      lineHeight: 24,
  },
  chipContainer: {
      flexWrap: 'wrap',
      gap: 10,
  },
  chip: {
      backgroundColor: theme.colors.primaryLight,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 24,
  },
  chipOutline: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: '#E0E0E0',
  },
  chipText: {
      color: theme.colors.primary,
      fontWeight: '600',
      fontSize: 14,
  },
  chipTextOutline: {
      color: theme.colors.textSecondary,
  },
  menuContainer: {
      marginTop: 10,
      borderTopWidth: 1,
      borderTopColor: '#F5F5F5',
      paddingTop: 10,
  },
  menuLink: {
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 16,
  },
  menuLinkContent: {
      alignItems: 'center',
      gap: 16,
  },
  iconBox: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: '#F5F7FA',
      justifyContent: 'center',
      alignItems: 'center',
  },
  menuLabel: {
      fontSize: 16,
      fontWeight: '500',
      color: theme.colors.text,
  },
});
