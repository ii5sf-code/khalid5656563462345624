import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { Ionicons, MaterialIcons, Feather } from '@expo/vector-icons';

export default function MenuScreen() {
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
                <Ionicons name="notifications-outline" size={24} color="#000" />
            </TouchableOpacity>
        </View>

        {/* Profile Section */}
        <View style={styles.profileSection}>
            <View style={styles.avatarContainer}>
                {/* Placeholder Avatar */}
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>K</Text>
                </View>
                <View style={styles.avatarBadge} />
            </View>
            <Text style={styles.profileName}>Khalid</Text>
            <Text style={styles.profileHandle}>@Khalid75827786</Text>
            <TouchableOpacity>
                <Text style={styles.viewProfileText}>View Profile</Text>
            </TouchableOpacity>
        </View>

        {/* Menu Items */}
        <View style={styles.menuList}>
            <MenuItem 
                icon={<Feather name="edit-2" size={22} color="#000" />} 
                label="Edit Profile" 
            />
            <MenuItem 
                icon={<Feather name="bookmark" size={22} color="#000" />} 
                label="Saved Posts" 
            />
            <MenuItem 
                icon={<Ionicons name="settings-outline" size={22} color="#000" />} 
                label="Settings" 
            />
            <MenuItem 
                icon={<MaterialIcons name="security" size={22} color="#000" />} 
                label="Help & Support" 
            />
             <MenuItem 
                icon={<Feather name="upload" size={22} color="#000" />} 
                label="Invite Friends" 
            />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const MenuItem = ({ icon, label }: { icon: any, label: string }) => (
    <TouchableOpacity style={styles.menuItem}>
        <View style={styles.menuItemContent}>
            <View style={styles.menuIcon}>{icon}</View>
            <Text style={styles.menuLabel}>{label}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#ccc" />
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
      color: '#999',
  },
  activeHeaderTabText: {
      color: '#000',
  },
  activeDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: 'red',
      marginTop: 4,
  },
  topActions: {
      position: 'absolute',
      top: 10,
      left: 20, // LTR: Left; RTL: Right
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
      backgroundColor: '#FFE4C4', // Bisque color for placeholder
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 3,
      borderColor: '#4CAF50', // Green border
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
      backgroundColor: '#4CAF50',
      borderWidth: 2,
      borderColor: '#fff',
  },
  profileName: {
      fontSize: 22,
      fontWeight: 'bold',
      color: '#000',
      marginBottom: 2,
  },
  profileHandle: {
      fontSize: 14,
      color: '#666',
      marginBottom: 8,
  },
  viewProfileText: {
      fontSize: 14,
      color: '#FF5A5F',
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
      borderBottomColor: '#f5f5f5',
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
      color: '#000',
      fontWeight: '500',
  },
});
