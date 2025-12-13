import { Redirect, Stack } from "expo-router";
import { useAuthStore } from '../features/auth/store/authStore';
import { useEffect, useState } from "react";
import { View, ActivityIndicator } from "react-native";
import { theme } from "../shared/theme/theme";
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export default function Index() {
  const { isAuthenticated, checkAuth } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);

  useEffect(() => {
    const init = async () => {
      await checkAuth();
      // Check if user has seen onboarding (simple local check)
      // For now, assuming if they are not auth, we show onboarding or login
      setLoading(false);
    };
    init();
  }, []);

  if (loading) {
      return (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background }}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
          </View>
      );
  }

  if (isAuthenticated) {
      return <Redirect href="/(tabs)" />;
  }

  // Redirect to Onboarding instead of Login directly
  return <Redirect href="/auth/onboarding" />;
}
