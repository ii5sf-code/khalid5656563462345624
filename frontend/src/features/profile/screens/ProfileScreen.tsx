import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, SafeAreaView, Dimensions, Platform } from 'react-native';
import { Ionicons, MaterialIcons, Feather, FontAwesome5 } from '@expo/vector-icons';
import { theme } from '../../../shared/theme/theme';
import { useAuthStore } from '../../auth/store/authStore';
import { router } from 'expo-router';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import { LinearGradient } from 'expo-linear-gradient';
import { COUNTRIES, SubscriptionTier, INTERESTS_DATA } from '../../../shared/types/user';

const { width } = Dimensions.get('window');

export const ProfileScreen = () => {
  const user = useAuthStore((state) => state.user);
  const { t, isRTL } = useLanguage();

  const alignStyle = { flexDirection: isRTL ? 'row-reverse' : 'row' } as const;
  const textAlignStyle = { textAlign: isRTL ? 'right' : 'left' } as const;

  // Get flag
  const countryObj = COUNTRIES.find(c => c.label === user?.country || c.value === user?.country);
  const flag = countryObj?.flag || "🌍";

  const isPremium = user?.subscription_tier !== SubscriptionTier.BASIC;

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
                    colors={['transparent', 'rgba(0,0,0,0.8)']}
                    style={styles.gradient}
                >
                    <View style={[styles.headerInfo, { alignItems: isRTL ? 'flex-end' : 'flex-start' }]}>
                        <View style={[styles.nameRow, alignStyle]}>
                            <Text style={styles.name}>{user?.name}, {user?.age}</Text>
                            {isPremium && <Ionicons name="star" size={24} color="#FFD700" style={{marginLeft: 8}} />}
                        </View>
                        
                        <View style={[styles.locationRow, alignStyle]}>
                             <Text style={styles.flag}>{flag}</Text>
                             <Text style={styles.location}>{user?.city}, {user?.country}</Text>
                        </View>
                    </View>
                </LinearGradient>
            </View>
            
            {/* FAB */}
            <TouchableOpacity style={styles.fab} onPress={() => router.push('/profile/edit')}>
                <MaterialIcons name="edit" size={24} color="#fff" />
            </TouchableOpacity>
        </View>

        {/* Content */}
        <View style={styles.contentBody}>
            
            {/* Trial / Subscription Banner */}
            {(user?.is_trial || isPremium) && (
                <TouchableOpacity onPress={() => router.push('/subscription')}>
                    <LinearGradient colors={['#FF9800', '#F57C00']} style={styles.premiumBanner}>
                        <View style={{flexDirection: 'row', alignItems: 'center', gap: 10}}>
                            <Ionicons name="diamond" size={24} color="#fff" />
                            <Text style={styles.premiumText}>
                                {user?.is_trial ? "Free Trial Active" : `${user?.subscription_tier} Member`}
                            </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#fff" />
                    </LinearGradient>
                </TouchableOpacity>
            )}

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
                    {user?.prayer_frequency && <Chip text={`Praying: ${user?.prayer_frequency}`} variant="outline" />}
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

            {/* Interests Tags */}
            {user?.interests && user.interests.length > 0 && (
                <View style={styles.section}>
                    <View style={[styles.sectionHeader, alignStyle]}>
                        <Ionicons name="heart" size={22} color={theme.colors.primary} />
                        <Text style={styles.sectionTitle}>Interests</Text>
                    </View>
                    <View style={[styles.chipContainer, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                        {user.interests.map((interest: string) => {
                            const interestData = INTERESTS_DATA.find(i => i.value === interest);
                            return (
                                <View key={interest} style={styles.interestChip}>
                                    {interestData?.icon && <Text style={styles.interestIcon}>{interestData.icon}</Text>}
                                    <Text style={styles.interestText}>{interestData?.label || interest}</Text>
                                </View>
                            );
                        })}
                    </View>
                </View>
            )}

            {/* Menu Links */}
            <View style={styles.menuContainer}>
                <MenuLink 
                    icon="star-outline" 
                    label="المفضلة" 
                    onPress={() => router.push('/favorites')} 
                    isRTL={isRTL} 
                />
                <MenuLink 
                    icon="card-outline" 
                    label="Subscription" 
                    onPress={() => router.push('/subscription')} 
                    isRTL={isRTL} 
                />
                <MenuLink 
                    icon="settings-outline" 
                    label={t('settings')} 
                    onPress={() => router.push('/settings')} 
                    isRTL={isRTL} 
                />
                <MenuLink 
                    icon="ban-outline" 
                    label="المحظورين" 
                    onPress={() => router.push('/blocked-users')} 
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
  nameRow: {
      alignItems: 'center',
      marginBottom: 4,
  },
  name: {
      fontSize: 32,
      fontWeight: 'bold',
      color: '#fff',
      textShadowColor: 'rgba(0,0,0,0.3)',
      textShadowOffset: {width: 0, height: 1},
      textShadowRadius: 4,
  },
  locationRow: {
      alignItems: 'center',
      gap: 6,
  },
  flag: {
      fontSize: 20,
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
  premiumBanner: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 16,
      borderRadius: 12,
      marginBottom: 24,
  },
  premiumText: {
      color: '#fff',
      fontWeight: 'bold',
      fontSize: 16,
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
  interestChip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.primaryLight,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 24,
      gap: 8,
  },
  interestIcon: {
      fontSize: 18,
  },
  interestText: {
      color: theme.colors.primary,
      fontWeight: '600',
      fontSize: 14,
  },
});
