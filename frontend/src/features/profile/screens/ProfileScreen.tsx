import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, SafeAreaView, Dimensions } from 'react-native';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import { theme } from '../../../shared/theme/theme';
import { useAuthStore } from '../../auth/store/authStore';
import { router } from 'expo-router';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import { LinearGradient } from 'expo-linear-gradient';
import { COUNTRIES, SubscriptionTier, INTERESTS_DATA, SKIN_TONE_DATA, HEALTH_STATUS_DATA, PERSONALITY_TRAITS_DATA, GOOD_CHARACTER_DATA } from '../../../shared/types/user';

const { width } = Dimensions.get('window');

export const ProfileScreen = () => {
  const user = useAuthStore((state) => state.user);
  const { t, isRTL } = useLanguage();

  const alignStyle = { flexDirection: isRTL ? 'row-reverse' : 'row' } as const;
  const textAlignStyle = { textAlign: isRTL ? 'right' : 'left' } as const;

  const countryObj = COUNTRIES.find(c => c.label === user?.country || c.value === user?.country || c.name === user?.country);
  const flag = countryObj?.flag || "🌍";
  const nationalityObj = COUNTRIES.find(c => c.name === user?.nationality);
  const nationalityFlag = nationalityObj?.flag || "🌍";
  const skinIcon = SKIN_TONE_DATA.find(s => s.value === user?.skin_tone)?.icon || '👤';
  const healthIcon = HEALTH_STATUS_DATA.find(h => h.value === user?.health_status)?.icon || '💪';

  const isPremium = user?.subscription_tier !== SubscriptionTier.BASIC;

  const InfoPill = ({ icon, text }: { icon: string; text: string }) => (
    <View style={styles.infoPill}>
      <Text style={styles.pillText}>{icon} {text}</Text>
    </View>
  );

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );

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
            
            <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} style={styles.gradient}>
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
          
          {/* Edit FAB */}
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
                    {user?.is_trial ? "الفترة التجريبية نشطة" : `عضوية ${user?.subscription_tier}`}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
          )}

          {/* 1. About Me / Bio */}
          {user?.bio && (
            <Section title="عني 📝">
              <Text style={styles.bioText}>{user.bio}</Text>
            </Section>
          )}

          {/* 2. Religion */}
          <Section title="الدين 🕌">
            <View style={styles.pillsContainer}>
              {user?.religion && <InfoPill icon="🕌" text={user.religion} />}
              {user?.sect && <InfoPill icon="📿" text={user.sect} />}
              {user?.practising_level && <InfoPill icon="🙏" text={user.practising_level} />}
              {user?.prayer_frequency && <InfoPill icon="🤲" text={user.prayer_frequency} />}
            </View>
          </Section>

          {/* 3. Physical & Personal Info */}
          <Section title="المعلومات الشخصية 📊">
            <View style={styles.pillsContainer}>
              {user?.height && <InfoPill icon="📏" text={`${user.height} سم`} />}
              {user?.weight && <InfoPill icon="⚖️" text={`${user.weight} كجم`} />}
              {user?.skin_tone && <InfoPill icon={skinIcon} text={user.skin_tone} />}
              {user?.health_status && <InfoPill icon={healthIcon} text={user.health_status} />}
              {user?.marital_status && <InfoPill icon="💍" text={user.marital_status} />}
              {user?.has_children && <InfoPill icon="👶" text={user.has_children} />}
              {user?.nationality && <InfoPill icon={nationalityFlag} text={user.nationality} />}
            </View>
          </Section>

          {/* 4. Lifestyle */}
          <Section title="نمط الحياة 🌟">
            <View style={styles.pillsContainer}>
              {user?.religious_commitment && <InfoPill icon="🕌" text={user.religious_commitment} />}
              {user?.education && <InfoPill icon="🎓" text={user.education} />}
              {user?.employment && <InfoPill icon="💼" text={user.employment} />}
              {user?.good_character && user.good_character.length > 0 && 
                user.good_character.map((item: string) => {
                  const charData = GOOD_CHARACTER_DATA.find(c => c.value === item);
                  return <InfoPill key={item} icon={charData?.icon || "😇"} text={item} />;
                })
              }
              {user?.halal_food && <InfoPill icon="🍖" text={user.halal_food} />}
              {user?.smoking && <InfoPill icon={user.smoking === 'No' ? '🚭' : '🚬'} text={user.smoking === 'No' ? 'لا أدخن' : user.smoking === 'Yes' ? 'مدخن' : user.smoking} />}
              {user?.drinking && <InfoPill icon={user.drinking === 'No' ? '🚫' : '🍷'} text={user.drinking === 'No' ? 'لا أشرب' : user.drinking === 'Yes' ? 'أشرب' : user.drinking} />}
              {user?.hijab && <InfoPill icon="🧕" text={user.hijab} />}
            </View>
          </Section>

          {/* 5. Personality Traits */}
          {user?.personality_traits && user.personality_traits.length > 0 && (
            <Section title="الشخصية ✨">
              <View style={styles.pillsContainer}>
                {user.personality_traits.map((trait: string) => {
                  const traitData = PERSONALITY_TRAITS_DATA.find(t => t.value === trait);
                  return <InfoPill key={trait} icon={traitData?.icon || '✨'} text={trait} />;
                })}
              </View>
            </Section>
          )}

          {/* 6. Interests */}
          {user?.interests && user.interests.length > 0 && (
            <Section title="الاهتمامات 🎯">
              <View style={styles.pillsContainer}>
                {user.interests.map((interest: string) => {
                  const interestData = INTERESTS_DATA.find(i => i.value === interest);
                  return <InfoPill key={interest} icon={interestData?.icon || '⭐'} text={interest} />;
                })}
              </View>
            </Section>
          )}

          {/* 7. Languages */}
          {user?.languages && user.languages.length > 0 && (
            <Section title="اللغات 🗣️">
              <View style={styles.pillsContainer}>
                {user.languages.map((lang: string) => (
                  <InfoPill key={lang} icon="🗣️" text={lang} />
                ))}
              </View>
            </Section>
          )}

          {/* Menu Links */}
          <View style={styles.menuContainer}>
            <MenuLink icon="card-outline" label="الاشتراك" onPress={() => router.push('/subscription')} isRTL={isRTL} />
            <MenuLink icon="settings-outline" label={t('settings')} onPress={() => router.push('/settings')} isRTL={isRTL} />
            <MenuLink icon="ban-outline" label="المحظورين" onPress={() => router.push('/blocked-users')} isRTL={isRTL} />
            <MenuLink icon="help-circle-outline" label={t('help_support')} isRTL={isRTL} />
            <MenuLink icon="share-social-outline" label={t('invite_friends')} isRTL={isRTL} />
          </View>

        </View>
      </ScrollView>
    </SafeAreaView>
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
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { paddingBottom: 40 },
  headerContainer: { position: 'relative', marginBottom: 20 },
  imageWrapper: { width: '100%', height: 380, backgroundColor: '#f0f0f0' },
  profileImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  placeholderImage: { width: '100%', height: '100%', backgroundColor: '#E0E0E0', justifyContent: 'center', alignItems: 'center' },
  placeholderText: { fontSize: 80, color: '#BDBDBD', fontWeight: 'bold' },
  gradient: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 150, justifyContent: 'flex-end', padding: 20 },
  headerInfo: { marginBottom: 10 },
  nameRow: { alignItems: 'center', marginBottom: 4 },
  name: { fontSize: 32, fontWeight: 'bold', color: '#fff', textShadowColor: 'rgba(0,0,0,0.3)', textShadowOffset: {width: 0, height: 1}, textShadowRadius: 4 },
  locationRow: { alignItems: 'center', gap: 6 },
  flag: { fontSize: 20 },
  location: { fontSize: 16, color: 'rgba(255,255,255,0.95)', fontWeight: '500' },
  fab: { position: 'absolute', bottom: -20, right: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: theme.colors.primary, justifyContent: 'center', alignItems: 'center', elevation: 6, shadowColor: theme.colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, borderWidth: 4, borderColor: '#fff' },
  contentBody: { paddingHorizontal: 20, paddingTop: 10 },
  premiumBanner: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderRadius: 12, marginBottom: 24 },
  premiumText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: theme.colors.text, marginBottom: 12 },
  bioText: { fontSize: 16, color: theme.colors.textSecondary, lineHeight: 24 },
  pillsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  infoPill: { backgroundColor: theme.colors.primaryLight, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  pillText: { fontSize: 14, color: theme.colors.primary, fontWeight: '500' },
  menuContainer: { marginTop: 20, borderTopWidth: 1, borderTopColor: '#F5F5F5', paddingTop: 10 },
  menuLink: { alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16 },
  menuLinkContent: { alignItems: 'center', gap: 16 },
  iconBox: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F5F7FA', justifyContent: 'center', alignItems: 'center' },
  menuLabel: { fontSize: 16, fontWeight: '500', color: theme.colors.text },
});
