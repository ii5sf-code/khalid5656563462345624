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
              size={26} 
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
              size={26} 
              color={color} 
            />
          ),
        }}
      />

      {/* 3. Favorites (Center - Special button) */}
      <Tabs.Screen
        name="favorites"
        options={{
          title: 'المفضلة',
          tabBarIcon: ({ focused }) => (
            <View style={[styles.favButton, focused && styles.favButtonActive]}>
                <Ionicons name="star" size={24} color="#fff" />
            </View>
          ),
          tabBarLabelStyle: { display: 'none' },
        }}
      />

      {/* 4. Chat */}
      <Tabs.Screen
        name="chat"
        options={{
          title: t('tab_chat'),
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? "chatbubble" : "chatbubble-outline"} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />

      {/* 5. Menu / Profile */}
      <Tabs.Screen
        name="index"
        options={{
          title: t('tab_menu'),
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? "person" : "person-outline"} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />
      
      {/* Hidden Screens */}
      <Tabs.Screen name="voice" options={{ href: null }} />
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
    height: Platform.OS === 'ios' ? 88 : 65,
    paddingBottom: Platform.OS === 'ios' ? 28 : 10,
    paddingTop: 8,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
  },
  favButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Platform.OS === 'ios' ? 30 : 40,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 4,
    borderColor: '#fff',
  },
  favButtonActive: {
    backgroundColor: '#FFC000',
    transform: [{ scale: 1.05 }],
  }
});
