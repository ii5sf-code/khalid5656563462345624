import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform } from 'react-native';
import { useAuthStore } from '../store/authStore';
import { router } from 'expo-router';
import { theme } from '../../../shared/theme/theme';

export const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const login = useAuthStore((state) => state.login);

  const handleLogin = () => {
    // TODO: Implement actual API call
    if (email && password) {
        login({ id: '1', name: 'Khalid', email });
        router.replace('/(tabs)');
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

                    <TouchableOpacity style={styles.button} onPress={handleLogin}>
                        <Text style={styles.buttonText}>Login</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.linkButton}>
                        <Text style={styles.linkText}>Don't have an account? Sign up</Text>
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
