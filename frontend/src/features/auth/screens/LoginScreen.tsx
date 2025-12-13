import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useAuthStore } from '../store/authStore';
import { router } from 'expo-router';
import { theme } from '../../../shared/theme/theme';

export const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, loading, error } = useAuthStore();

  const handleLogin = async () => {
    if (!email || !password) {
        Alert.alert("Error", "Please enter email and password");
        return;
    }

    try {
        await login({ email, password });
        router.replace('/(tabs)');
    } catch (e) {
        // Error already handled in store/ui via error state
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <View style={styles.content}>
                <Text style={styles.title}>HalalVoice</Text>
                <Text style={styles.subtitle}>Sign in to continue</Text>

                {error && <Text style={styles.errorText}>{error}</Text>}

                <View style={styles.form}>
                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Email</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter your email"
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Password</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter your password"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                        />
                    </View>

                    <TouchableOpacity 
                        style={[styles.button, loading && styles.buttonDisabled]} 
                        onPress={handleLogin}
                        disabled={loading}
                    >
                        <Text style={styles.buttonText}>{loading ? "Logging in..." : "Login"}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.linkButton} onPress={() => router.replace('/auth/register')}>
                        <Text style={styles.linkText}>Don&apos;t have an account? Sign up</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
      flex: 1,
      backgroundColor: theme.colors.background,
  },
  container: {
      flex: 1,
  },
  content: {
      flex: 1,
      padding: theme.spacing.l,
      justifyContent: 'center',
  },
  title: {
      ...theme.typography.h1,
      fontSize: 32,
      color: theme.colors.primary,
      textAlign: 'center',
      marginBottom: theme.spacing.s,
  },
  subtitle: {
      ...theme.typography.caption,
      fontSize: 16,
      textAlign: 'center',
      marginBottom: theme.spacing.xl,
  },
  errorText: {
      color: theme.colors.error,
      textAlign: 'center',
      marginBottom: theme.spacing.m,
  },
  form: {
      width: '100%',
  },
  inputContainer: {
      marginBottom: theme.spacing.m,
  },
  label: {
      ...theme.typography.body,
      fontWeight: '600',
      marginBottom: theme.spacing.s,
  },
  input: {
      backgroundColor: theme.colors.backgroundSecondary,
      borderRadius: theme.borderRadius.m,
      padding: theme.spacing.m,
      fontSize: 16,
      borderWidth: 1,
      borderColor: theme.colors.border,
  },
  button: {
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius.m,
      padding: theme.spacing.m,
      alignItems: 'center',
      marginTop: theme.spacing.m,
  },
  buttonDisabled: {
      backgroundColor: theme.colors.textSecondary,
  },
  buttonText: {
      color: theme.colors.white,
      fontSize: 16,
      fontWeight: 'bold',
  },
  linkButton: {
      marginTop: theme.spacing.l,
      alignItems: 'center',
  },
  linkText: {
      color: theme.colors.textSecondary,
      fontSize: 14,
  },
});
