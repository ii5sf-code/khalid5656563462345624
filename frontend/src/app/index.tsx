import { Redirect } from "expo-router";
import { useAuthStore } from '../features/auth/store/authStore';
import { useEffect, useState } from "react";
import { View, ActivityIndicator } from "react-native";
import { theme } from "../shared/theme/theme";

export default function Index() {
  const { isAuthenticated, checkAuth } = useAuthStore();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const init = async () => {
      await checkAuth();
      setChecking(false);
    };
    init();
  }, []);

  if (checking) {
      return (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background }}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
          </View>
      );
  }

  if (!isAuthenticated) {
      return <Redirect href="/auth/login" />;
  }

  return <Redirect href="/(tabs)" />;
}
