import React from 'react';
import { Tabs } from 'expo-router';
import { Platform, View, StyleSheet } from 'react-native';
import { Ionicons, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '../../shared/theme/theme';
import { useLanguage } from '../../shared/i18n/LanguageContext';

export default function TabLayout() {
  const { t } = useLanguage();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textLight,
        tabBarShowLabel: true,
        tabBarLabelStyle: styles.tabLabel,
      }}>
      
      {/* 1. Discover */}
      <Tabs.Screen
        name="discover"
        options={{
          title: t('tab_discover'),
          tabBarIcon: ({ color, focused }) => (
            <MaterialCommunityIcons 
              name={focused ? "cards" : "cards-outline"} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />
      
      {/* 2. Matches */}
      <Tabs.Screen
        name="matches"
        options={{
          title: t('tab_matches'),
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? "heart" : "heart-outline"} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />

      {/* 3. Voice Match (Center) */}
      <Tabs.Screen
        name="voice"
        options={{
          title: t('tab_voice'),
          tabBarIcon: ({ focused }) => (
            <View style={[styles.voiceButton, focused && styles.voiceButtonActive]}>
                <Ionicons name="mic" size={22} color="#fff" />
            </View>
          ),
          tabBarLabelStyle: { display: 'none' },
        }}
      />

      {/* 4. Favorites */}
      <Tabs.Screen
        name="favorites"
        options={{
          title: 'المفضلة',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? "star" : "star-outline"} 
              size={24} 
              color={focused ? '#FFD700' : color} 
            />
          ),
        }}
      />

      {/* 5. Chat */}
      <Tabs.Screen
        name="chat"
        options={{
          title: t('tab_chat'),
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? "chatbubble" : "chatbubble-outline"} 
              size={22} 
              color={color} 
            />
          ),
        }}
      />

      {/* 6. Menu / Profile */}
      <Tabs.Screen
        name="index"
        options={{
          title: t('tab_menu'),
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? "person" : "person-outline"} 
              size={22} 
              color={color} 
            />
          ),
        }}
      />
      
      {/* Hidden Screens */}
      <Tabs.Screen name="jamaa" options={{ href: null }} />
      <Tabs.Screen name="activity" options={{ href: null }} />
      <Tabs.Screen name="marriage" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 0,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    height: Platform.OS === 'ios' ? 88 : 60,
    paddingBottom: Platform.OS === 'ios' ? 28 : 8,
    paddingTop: 6,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '500',
    marginTop: 0,
  },
  voiceButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Platform.OS === 'ios' ? 25 : 30,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 3,
    borderColor: '#fff',
  },
  voiceButtonActive: {
    backgroundColor: '#D91E48',
    transform: [{ scale: 1.05 }],
  }
});
