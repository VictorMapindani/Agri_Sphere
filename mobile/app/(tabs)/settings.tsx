import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { POTATO_STAGES } from '@/constants/stages';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ThemePreference, useAppStore } from '@/store/use-app-store';
import {
  cancelStageNotifications,
  ensureNotificationPermissions,
  scheduleStageNotifications,
} from '@/utils/notifications';

const themeOptions: { label: string; value: ThemePreference }[] = [
  { label: 'System', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

export default function SettingsScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const accent = Colors[colorScheme].tint;
  const router = useRouter();
  const role = useAppStore((state) => state.role);
  const displayName = useAppStore((state) => state.displayName);
  const themePreference = useAppStore((state) => state.themePreference);
  const setThemePreference = useAppStore((state) => state.setThemePreference);
  const notificationsEnabled = useAppStore((state) => state.notificationsEnabled);
  const setNotificationsEnabled = useAppStore((state) => state.setNotificationsEnabled);
  const logout = useAppStore((state) => state.logout);
  const updateProfileName = useAppStore((state) => state.updateProfileName);
  const farmerLocation = useAppStore((state) => state.farmerLocation);
  const farmerCoordinates = useAppStore((state) => state.farmerCoordinates);
  const setFarmerLocation = useAppStore((state) => state.setFarmerLocation);
  const dealerLocation = useAppStore((state) => state.dealerLocation);
  const dealerCoordinates = useAppStore((state) => state.dealerCoordinates);
  const setDealerLocation = useAppStore((state) => state.setDealerLocation);

  const [nameInput, setNameInput] = useState(displayName);
  const [farmerLocationInput, setFarmerLocationInput] = useState(farmerLocation);
  const [farmerLatInput, setFarmerLatInput] = useState(farmerCoordinates?.lat?.toString() ?? '');
  const [farmerLngInput, setFarmerLngInput] = useState(farmerCoordinates?.lng?.toString() ?? '');
  const [dealerLocationInput, setDealerLocationInput] = useState(dealerLocation);
  const [dealerLatInput, setDealerLatInput] = useState(dealerCoordinates?.lat?.toString() ?? '');
  const [dealerLngInput, setDealerLngInput] = useState(dealerCoordinates?.lng?.toString() ?? '');

  const handleToggleNotifications = async (value: boolean) => {
    if (value) {
      const granted = await ensureNotificationPermissions();
      if (!granted) {
        Alert.alert('Permission required', 'Enable notifications in system settings to activate alerts.');
        return;
      }
      await scheduleStageNotifications(POTATO_STAGES);
    } else {
      await cancelStageNotifications();
    }
    setNotificationsEnabled(value);
  };

  const handleLogout = () => {
    logout();
    router.replace('/auth/register');
  };

  const handleSaveProfile = () => {
    if (nameInput.trim()) {
      updateProfileName(nameInput.trim());
    }
  };

  const saveLocation = (type: 'farmer' | 'dealer') => {
    const latInput = type === 'farmer' ? farmerLatInput : dealerLatInput;
    const lngInput = type === 'farmer' ? farmerLngInput : dealerLngInput;
    const locationInput = type === 'farmer' ? farmerLocationInput : dealerLocationInput;
    const setter = type === 'farmer' ? setFarmerLocation : setDealerLocation;

    const coordsValid =
      latInput !== '' && lngInput !== '' && !Number.isNaN(Number(latInput)) && !Number.isNaN(Number(lngInput));
    setter(locationInput, coordsValid ? { lat: Number(latInput), lng: Number(lngInput) } : null);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: Colors[colorScheme].background }]}>
      <ThemedView style={styles.container}>
        <View style={styles.profileRow}>
          <Image source={require('@/assets/images/icon.png')} style={styles.profileLogo} />
          <View>
            <ThemedText type="title">Settings</ThemedText>
            <ThemedText style={styles.muted}>Manage appearance, profile & notifications</ThemedText>
          </View>
        </View>

        <ThemedView style={[styles.card, { backgroundColor: Colors[colorScheme].surface }]}>
          <ThemedText type="subtitle">Profile</ThemedText>
          <ThemedText style={styles.muted}>Current role: {role ? role.toUpperCase() : 'Unset'}</ThemedText>
          <TextInput
            placeholder="Display name"
            value={nameInput}
            onChangeText={setNameInput}
            style={styles.input}
          />
          <Pressable
            style={[styles.primaryButton, { backgroundColor: accent, opacity: nameInput ? 1 : 0.5 }]}
            disabled={!nameInput}
            onPress={handleSaveProfile}
          >
            <ThemedText type="defaultSemiBold" style={{ color: '#fff' }}>
              Save profile
            </ThemedText>
          </Pressable>
        </ThemedView>

        <ThemedView style={[styles.card, { backgroundColor: Colors[colorScheme].surface }]}>
          <ThemedText type="subtitle">Theme</ThemedText>
          <View style={styles.themeRow}>
            {themeOptions.map((option) => {
              const active = option.value === themePreference;
              return (
                <Pressable
                  key={option.value}
                  style={[
                    styles.themePill,
                    {
                      borderColor: active ? accent : '#666',
                      backgroundColor: active ? `${accent}15` : 'transparent',
                    },
                  ]}
                  onPress={() => setThemePreference(option.value)}
                >
                  <ThemedText type="defaultSemiBold">{option.label}</ThemedText>
                </Pressable>
              );
            })}
          </View>
        </ThemedView>

        <ThemedView style={[styles.card, { backgroundColor: Colors[colorScheme].surface }]}>
          <View style={styles.row}>
            <ThemedText type="subtitle">Stage notifications</ThemedText>
            <Switch value={notificationsEnabled} onValueChange={handleToggleNotifications} />
          </View>
          <ThemedText style={styles.muted}>
            Receive push reminders for each potato crop stage from the advisory module.
          </ThemedText>
        </ThemedView>

        {role === 'farmer' && (
          <ThemedView style={[styles.card, { backgroundColor: Colors[colorScheme].surface }]}>
            <ThemedText type="subtitle">Farm location</ThemedText>
            <TextInput
              placeholder="Ward 12, Goromonzi"
              value={farmerLocationInput}
              onChangeText={setFarmerLocationInput}
              style={styles.input}
            />
            <View style={styles.row}>
              <View style={styles.coordField}>
                <ThemedText>Latitude</ThemedText>
                <TextInput
                  placeholder="-17.8277"
                  value={farmerLatInput}
                  onChangeText={setFarmerLatInput}
                  keyboardType="decimal-pad"
                  style={styles.input}
                />
              </View>
              <View style={styles.coordField}>
                <ThemedText>Longitude</ThemedText>
                <TextInput
                  placeholder="31.0534"
                  value={farmerLngInput}
                  onChangeText={setFarmerLngInput}
                  keyboardType="decimal-pad"
                  style={styles.input}
                />
              </View>
            </View>
            <Pressable style={[styles.primaryButton, { backgroundColor: accent }]} onPress={() => saveLocation('farmer')}>
              <ThemedText type="defaultSemiBold" style={{ color: '#fff' }}>
                Save farm location
              </ThemedText>
            </Pressable>
          </ThemedView>
        )}

        {role === 'dealer' && (
          <ThemedView style={[styles.card, { backgroundColor: Colors[colorScheme].surface }]}>
            <ThemedText type="subtitle">Dealer branch location</ThemedText>
            <TextInput
              placeholder="Ruwa Growth Point"
              value={dealerLocationInput}
              onChangeText={setDealerLocationInput}
              style={styles.input}
            />
            <View style={styles.row}>
              <View style={styles.coordField}>
                <ThemedText>Latitude</ThemedText>
                <TextInput
                  placeholder="-17.9000"
                  value={dealerLatInput}
                  onChangeText={setDealerLatInput}
                  keyboardType="decimal-pad"
                  style={styles.input}
                />
              </View>
              <View style={styles.coordField}>
                <ThemedText>Longitude</ThemedText>
                <TextInput
                  placeholder="31.1000"
                  value={dealerLngInput}
                  onChangeText={setDealerLngInput}
                  keyboardType="decimal-pad"
                  style={styles.input}
                />
              </View>
            </View>
            <Pressable style={[styles.primaryButton, { backgroundColor: accent }]} onPress={() => saveLocation('dealer')}>
              <ThemedText type="defaultSemiBold" style={{ color: '#fff' }}>
                Save branch location
              </ThemedText>
            </Pressable>
          </ThemedView>
        )}

        <Pressable style={[styles.logoutButton, { borderColor: accent }]} onPress={handleLogout}>
          <ThemedText type="defaultSemiBold" style={{ color: accent }}>
            Switch role / Logout
          </ThemedText>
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
    padding: 16,
    gap: 16,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  profileLogo: {
    width: 56,
    height: 56,
    borderRadius: 16,
  },
  card: {
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    borderColor: '#d0d7de',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  primaryButton: {
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  themeRow: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  themePill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  muted: {
    opacity: 0.7,
  },
  logoutButton: {
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  coordField: {
    flex: 1,
  },
});
