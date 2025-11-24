import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthApi } from '@/lib/api';
import { useAppStore } from '@/store/use-app-store';

export default function LoginScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const accent = Colors[colorScheme].tint;
  const router = useRouter();
  const setSession = useAppStore((state) => state.setSession);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) return;
    try {
      setLoading(true);
      const response = await AuthApi.login(email.trim().toLowerCase(), password);
      const role = response.user.role === 'DEALER' ? 'dealer' : 'farmer';
      setSession({
        token: response.token,
        role,
        displayName: response.user.displayName,
        email: response.user.email,
      });
      router.replace('/(tabs)');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to sign in. Please try again.';
      Alert.alert('Login failed', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: Colors[colorScheme].background }]}> 
      <ThemedView style={styles.container}>
        <ThemedText type="title">Sign in to AgriSphere</ThemedText>
        <ThemedText style={styles.subtitle}>Access your farmer or agro-dealer workspace.</ThemedText>

        <ThemedText>Email</ThemedText>
        <TextInput
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
          style={styles.input}
        />

        <ThemedText>Password</ThemedText>
        <TextInput
          placeholder="********"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={styles.input}
        />

        <Pressable
          style={[
            styles.primaryButton,
            { backgroundColor: accent, opacity: email && password && !loading ? 1 : 0.5 },
          ]}
          disabled={!email || !password || loading}
          onPress={handleLogin}
        >
          <ThemedText type="defaultSemiBold" style={{ color: '#fff' }}>
            {loading ? 'Signing in…' : 'Sign in'}
          </ThemedText>
        </Pressable>

        <ThemedText style={styles.switchText}>
          Need an account?{' '}
          <Link href="/auth/register">
            <ThemedText type="link">Create one</ThemedText>
          </Link>
        </ThemedText>
        <Pressable onPress={() => router.replace('/auth/register')}>
          <ThemedText type="link">Go to sign up</ThemedText>
        </Pressable>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 24,
    gap: 12,
    justifyContent: 'center',
  },
  subtitle: {
    opacity: 0.7,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    borderColor: '#d0d7de',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  primaryButton: {
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  switchText: {
    marginTop: 16,
  },
});
