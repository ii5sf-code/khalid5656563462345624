import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, Alert, ScrollView } from 'react-native';
import { useAuthStore } from '../store/authStore';
import { router } from 'expo-router';
import { theme } from '../../../shared/theme/theme';
import { Religion, Sect, RELIGION_SECT_MAP } from '../../../shared/types/user';
import { Picker } from '@react-native-picker/picker';

export const RegisterScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [religion, setReligion] = useState<Religion>(Religion.ISLAM);
  const [sect, setSect] = useState<Sect>(Sect.SUNNI);
  
  const { register, loading, error } = useAuthStore();

  // Reset sect when religion changes to default valid option
  useEffect(() => {
      const validSects = RELIGION_SECT_MAP[religion];
      if (validSects && validSects.length > 0) {
          setSect(validSects[0]);
      }
  }, [religion]);

  const handleRegister = async () => {
    if (!email || !password || !name) {
        Alert.alert("Error", "Please fill all fields");
        return;
    }
    
    try {
        await register({ email, password, name, religion, sect });
        router.replace('/(tabs)');
    } catch (e) {
        // Error handling handled by store, shown below via error state usually or alert
        // Alert.alert("Registration Failed", error || "Unknown error");
    }
  };

  const availableSects = RELIGION_SECT_MAP[religion] || [];

  return (
    <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.title}>Create Account</Text>
                <Text style={styles.subtitle}>Join HalalVoice today</Text>

                {error && <Text style={styles.errorText}>{error}</Text>}

                <View style={styles.form}>
                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Full Name</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Your Name"
                            value={name}
                            onChangeText={setName}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Email</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Email Address"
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
                            placeholder="Password"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Religion</Text>
                        <View style={styles.pickerContainer}>
                            <Picker
                                selectedValue={religion}
                                onValueChange={(itemValue) => setReligion(itemValue)}
                            >
                                {Object.values(Religion).map((r) => (
                                    <Picker.Item key={r} label={r} value={r} />
                                ))}
                            </Picker>
                        </View>
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Sect / Denomination</Text>
                        <View style={styles.pickerContainer}>
                            <Picker
                                selectedValue={sect}
                                onValueChange={(itemValue) => setSect(itemValue)}
                                enabled={availableSects.length > 0}
                            >
                                {availableSects.map((s) => (
                                    <Picker.Item key={s} label={s} value={s} />
                                ))}
                            </Picker>
                        </View>
                    </View>

                    <TouchableOpacity 
                        style={[styles.button, loading && styles.buttonDisabled]} 
                        onPress={handleRegister}
                        disabled={loading}
                    >
                        <Text style={styles.buttonText}>{loading ? "Creating..." : "Sign Up"}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.linkButton} onPress={() => router.replace('/auth/login')}>
                        <Text style={styles.linkText}>Already have an account? Login</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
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
      padding: theme.spacing.l,
      paddingBottom: 40,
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
  pickerContainer: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.m,
      backgroundColor: theme.colors.backgroundSecondary,
      // Picker styling varies by platform, this is a basic container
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
