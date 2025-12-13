import { Redirect, Stack } from "expo-router";
import { useAuthStore } from '../features/auth/store/authStore';
import { useEffect, useState } from "react";
import { View, ActivityIndicator, Image, StyleSheet, Dimensions } from "react-native";
import { theme } from "../shared/theme/theme";
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

export default function Index() {
  const { isAuthenticated, checkAuth } = useAuthStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      await checkAuth();
      // Simulate splash time
      setTimeout(() => setLoading(false), 2000);
    };
    init();
  }, []);

  if (loading) {
      return (
          <View style={styles.container}>
              {/* Dark to Light Gradient Splash */}
              <LinearGradient
                  colors={['#000000', '#1A1A1A', '#333333']}
                  style={styles.background}
              >
                  <View style={styles.glowContainer}>
                      <Image 
                          source={require('../../assets/images/logo-gold.png')} 
                          style={styles.logo} 
                          resizeMode="contain" 
                      />
                  </View>
                  <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 50 }} />
              </LinearGradient>
          </View>
      );
  }

  if (isAuthenticated) {
      return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/auth/onboarding" />;
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    background: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    glowContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: theme.colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 40,
        elevation: 20, // Android glow
    },
    logo: {
        width: width * 0.7,
        height: 150,
    }
});
