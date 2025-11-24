import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthApi } from '@/lib/api';
import { useAppStore, UserRole } from '@/store/use-app-store';

const roleOptions: { label: string; value: UserRole; description: string }[] = [
  {
    label: 'Farmer',
    value: 'farmer',
    description: 'Track potato stages, scout diseases and find agro-dealers.',
  },
  {
    label: 'Agro-dealer',
    value: 'dealer',
    description: 'Manage inventory, view farmer leads and share advisories.',
  },
];

export default function RegisterScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const accent = Colors[colorScheme].tint;
  const setSession = useAppStore((state) => state.setSession);
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [dealerShopName, setDealerShopName] = useState('');
  const [dealerAddress, setDealerAddress] = useState('');
  const [dealerLat, setDealerLat] = useState('');
  const [dealerLng, setDealerLng] = useState('');
  const [dealerRadius, setDealerRadius] = useState('25');
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    if (!selectedRole || !name.trim() || !email.trim() || !password || !confirmPassword) {
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Passwords do not match', 'Make sure both password fields are identical.');
      return;
    }
    try {
      setLoading(true);
      const payload: Parameters<typeof AuthApi.register>[0] = {
        displayName: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        phone: phone.trim() || undefined,
        role: selectedRole,
      };

      if (selectedRole === 'dealer') {
        if (!dealerShopName.trim() || !dealerAddress.trim() || !dealerLat || !dealerLng) {
          Alert.alert('Missing details', 'Please provide dealer shop name, address, and coordinates.');
          setLoading(false);
          return;
        }
        payload.dealerProfile = {
          shopName: dealerShopName.trim(),
          address: dealerAddress.trim(),
          lat: Number(dealerLat),
          lng: Number(dealerLng),
          radiusKm: Number(dealerRadius) || 25,
          contactPhone: phone.trim() || undefined,
        };
      }

      const response = await AuthApi.register(payload);
      const role = response.user.role === 'DEALER' ? 'dealer' : 'farmer';
      setSession({
        token: response.token,
        role,
        displayName: response.user.displayName,
        email: response.user.email,
      });
      router.replace('/(tabs)');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to create your account right now.';
      Alert.alert('Registration failed', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: Colors[colorScheme].background }]}> 
      <ThemedView style={styles.container}>
        <ThemedText type="title">Create your AgriSphere profile</ThemedText>
        <ThemedText style={styles.subtitle}>
          Tell us who you are so we can tailor dashboards and alerts.
        </ThemedText>

        <View style={styles.formGroup}>
          <ThemedText type="subtitle">Display name</ThemedText>
          <TextInput
            placeholder="e.g. Kudakwashe Nyoni"
            value={name}
            onChangeText={setName}
            style={styles.input}
          />
        </View>

        <View style={styles.formGroup}>
          <ThemedText type="subtitle">Email</ThemedText>
          <TextInput
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            style={styles.input}
          />
        </View>

        <View style={styles.formGroup}>
          <ThemedText type="subtitle">Phone (optional)</ThemedText>
          <TextInput placeholder="+263 77 000 0000" value={phone} onChangeText={setPhone} style={styles.input} />
        </View>

        <View style={styles.formGroup}>
          <ThemedText type="subtitle">Password</ThemedText>
          <TextInput placeholder="********" secureTextEntry value={password} onChangeText={setPassword} style={styles.input} />
        </View>

        <View style={styles.formGroup}>
          <ThemedText type="subtitle">Confirm password</ThemedText>
          <TextInput
            placeholder="********"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            style={styles.input}
          />
        </View>

        <ThemedText type="subtitle">Select your role</ThemedText>
        {roleOptions.map((role) => {
          const isActive = selectedRole === role.value;
          return (
            <Pressable
              key={role.value}
              onPress={() => setSelectedRole(role.value)}
              style={[
                styles.roleCard,
                {
                  borderColor: isActive ? accent : '#888',
                  backgroundColor: isActive ? `${accent}15` : 'transparent',
                },
              ]}
            >
              <ThemedText type="defaultSemiBold">{role.label}</ThemedText>
              <ThemedText style={styles.roleDescription}>{role.description}</ThemedText>
            </Pressable>
          );
        })}

        {selectedRole === 'dealer' && (
          <View style={styles.formGroup}>
            <ThemedText type="subtitle">Dealer profile</ThemedText>
            <TextInput
              placeholder="Shop name"
              value={dealerShopName}
              onChangeText={setDealerShopName}
              style={styles.input}
            />
            <TextInput
              placeholder="Physical address"
              value={dealerAddress}
              onChangeText={setDealerAddress}
              style={styles.input}
            />
            <View style={styles.coordRow}>
              <TextInput
                placeholder="Latitude"
                keyboardType="decimal-pad"
                value={dealerLat}
                onChangeText={setDealerLat}
                style={[styles.input, styles.coordInput]}
              />
              <TextInput
                placeholder="Longitude"
                keyboardType="decimal-pad"
                value={dealerLng}
                onChangeText={setDealerLng}
                style={[styles.input, styles.coordInput]}
              />
              <TextInput
                placeholder="Radius km"
                keyboardType="numeric"
                value={dealerRadius}
                onChangeText={setDealerRadius}
                style={[styles.input, styles.coordInput]}
              />
            </View>
          </View>
        )}

        <Pressable
          style={[
            styles.primaryButton,
            {
              backgroundColor: accent,
              opacity: selectedRole && name && email && password && confirmPassword && !loading ? 1 : 0.5,
            },
          ]}
          disabled={!selectedRole || !name || !email || !password || !confirmPassword || loading}
          onPress={handleContinue}
        >
          <ThemedText type="defaultSemiBold" style={styles.primaryButtonText}>
            {loading ? 'Creating account…' : 'Continue'}
          </ThemedText>
        </Pressable>

        <ThemedText style={styles.switchText}>
          Already have an account?{' '}
          <Link href="/auth/login">
            <ThemedText type="link">Sign in</ThemedText>
          </Link>
        </ThemedText>
        <Pressable onPress={() => router.replace('/auth/login')}>
          <ThemedText type="link">Go to login</ThemedText>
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
    gap: 16,
    justifyContent: 'center',
  },
  subtitle: {
    opacity: 0.7,
  },
  formGroup: {
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  coordRow: {
    flexDirection: 'row',
    gap: 8,
  },
  coordInput: {
    flex: 1,
  },
  roleCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 4,
  },
  roleDescription: {
    opacity: 0.7,
  },
  primaryButton: {
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  primaryButtonText: {
    color: '#fff',
  },
  switchText: {
    marginTop: 12,
  },
});
