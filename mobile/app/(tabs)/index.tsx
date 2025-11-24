import { Image } from 'expo-image';
import { Link } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { POTATO_STAGES } from '@/constants/stages';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { FarmerApi } from '@/lib/api';
import { useAppStore } from '@/store/use-app-store';

type IconName = Parameters<typeof IconSymbol>[0]['name'];

type QuickAction = {
  title: string;
  subtitle: string;
  icon: IconName;
  href: string;
};

const quickActions: QuickAction[] = [
  {
    title: 'Scan Leaf',
    subtitle: 'Detect potato diseases',
    icon: 'camera.viewfinder',
    href: '/(tabs)/disease',
  },
  {
    title: 'Stage Advisory',
    subtitle: 'See weekly tasks',
    icon: 'leaf.fill',
    href: '/(tabs)/advisory',
  },
  {
    title: 'Find Dealers',
    subtitle: 'Ranked by distance',
    icon: 'mappin.and.ellipse',
    href: '/(tabs)/dealers',
  },
];

const stageInsights = [
  { label: 'Current stage', value: 'Vegetative growth' },
  { label: 'Days in stage', value: '12 / 18 days' },
  { label: 'Next action', value: 'Foliar feed + scouting' },
];

const alerts = [
  {
    title: 'Late blight risk elevated',
    detail: 'Moisture index 86%. Spray protectant fungicide within 48h.',
  },
  {
    title: 'Dealer restocked seed potatoes',
    detail: 'TechSeed Agro (14 km away) now has BP1 certified seed.',
  },
];

const heroImage =
  'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=1200&q=60';

export default function DashboardScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const accent = Colors[colorScheme].tint;
  const displayName = useAppStore((state) => state.displayName) || 'Farmer';
  const fields = useAppStore((state) => state.fields);
  const token = useAppStore((state) => state.accessToken);
  const farmerLocation = useAppStore((state) => state.farmerLocation);
  const farmerCoordinates = useAppStore((state) => state.farmerCoordinates);
  const addField = useAppStore((state) => state.addField);
  const setFields = useAppStore((state) => state.setFields);
  const setFarmerLocation = useAppStore((state) => state.setFarmerLocation);

  const [fieldName, setFieldName] = useState('');
  const [fieldSize, setFieldSize] = useState('');
  const [fieldLocation, setFieldLocation] = useState('');
  const [fieldStage, setFieldStage] = useState(POTATO_STAGES[0].title);
  const [locationInput, setLocationInput] = useState(farmerLocation);
  const [latInput, setLatInput] = useState(farmerCoordinates?.lat?.toString() ?? '');
  const [lngInput, setLngInput] = useState(farmerCoordinates?.lng?.toString() ?? '');
  const [syncingFields, setSyncingFields] = useState(false);
  const [creatingField, setCreatingField] = useState(false);

  const stageOptions = useMemo(() => POTATO_STAGES.map((stage) => stage.title), []);

  const mapFieldFromApi = (field: Awaited<ReturnType<typeof FarmerApi.createField>>) => ({
    id: field.id,
    name: field.name,
    sizeHa: field.sizeHa,
    stage: field.stage,
    location: field.ward ?? 'Location pending',
    lat: field.lat ?? undefined,
    lng: field.lng ?? undefined,
  });

  useEffect(() => {
    if (!token) return;
    let isMounted = true;
    setSyncingFields(true);
    FarmerApi.listFields()
      .then((serverFields) => {
        if (!isMounted) return;
        setFields(serverFields.map(mapFieldFromApi));
      })
      .catch((error) => {
        const message = error instanceof Error ? error.message : 'Unable to load your fields right now.';
        Alert.alert('Sync failed', message);
      })
      .finally(() => {
        if (isMounted) setSyncingFields(false);
      });
    return () => {
      isMounted = false;
    };
  }, [token, setFields]);

  const handleAddField = async () => {
    const sizeHa = parseFloat(fieldSize);
    if (!fieldName.trim() || Number.isNaN(sizeHa) || sizeHa <= 0) {
      return;
    }
    const latValue = latInput ? Number(latInput) : undefined;
    const lngValue = lngInput ? Number(lngInput) : undefined;
    const normalizedLat = latValue !== undefined && !Number.isNaN(latValue) ? latValue : undefined;
    const normalizedLng = lngValue !== undefined && !Number.isNaN(lngValue) ? lngValue : undefined;
    try {
      setCreatingField(true);
      const created = await FarmerApi.createField({
        name: fieldName.trim(),
        sizeHa,
        stage: fieldStage,
        ward: fieldLocation.trim() || farmerLocation || undefined,
        lat: normalizedLat,
        lng: normalizedLng,
      });
      addField(mapFieldFromApi(created));
      setFieldName('');
      setFieldSize('');
      setFieldLocation('');
      setFieldStage(POTATO_STAGES[0].title);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to save field. Please try again.';
      Alert.alert('Add field failed', message);
    } finally {
      setCreatingField(false);
    }
  };

  const handleSaveLocation = () => {
    const coordsValid = latInput !== '' && lngInput !== '' && !Number.isNaN(Number(latInput)) && !Number.isNaN(Number(lngInput));
    setFarmerLocation(locationInput, coordsValid ? { lat: Number(latInput), lng: Number(lngInput) } : null);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: Colors[colorScheme].background }]}>
      <ScrollView contentContainerStyle={styles.container}>
        <ThemedView style={[styles.hero, { backgroundColor: Colors[colorScheme].surface }]}>
          <View style={styles.heroHeader}>
            <Image source={require('@/assets/images/icon.png')} style={styles.logo} />
            <View>
              <ThemedText type="title">Mhoro, {displayName}</ThemedText>
              <ThemedText style={styles.heroSubtitle}>AgriSphere Smart Farming Dashboard</ThemedText>
            </View>
          </View>
          <ThemedText type="defaultSemiBold">Ward 12 • 1.2 ha • BP1 Variety</ThemedText>
          <Image source={{ uri: heroImage }} style={styles.heroImage} contentFit="cover" />
        </ThemedView>

        <ThemedView style={styles.section}>
          <SectionHeader title="Farm location" />
          <View style={styles.formRow}>
            <View style={{ flex: 1 }}>
              <ThemedText type="defaultSemiBold">Address / ward</ThemedText>
              <TextInput
                placeholder="Ward 12, Goromonzi"
                value={locationInput}
                onChangeText={setLocationInput}
                style={styles.input}
              />
            </View>
          </View>
          <View style={styles.formRow}>
            <View style={styles.coordField}>
              <ThemedText type="defaultSemiBold">Latitude</ThemedText>
              <TextInput
                placeholder="-17.8277"
                keyboardType="numeric"
                value={latInput}
                onChangeText={setLatInput}
                style={styles.input}
              />
            </View>
            <View style={styles.coordField}>
              <ThemedText type="defaultSemiBold">Longitude</ThemedText>
              <TextInput
                placeholder="31.0534"
                keyboardType="numeric"
                value={lngInput}
                onChangeText={setLngInput}
                style={styles.input}
              />
            </View>
          </View>
          <Pressable style={[styles.primaryButton, { backgroundColor: accent }]} onPress={handleSaveLocation}>
            <ThemedText type="defaultSemiBold" style={{ color: '#fff' }}>
              Save location
            </ThemedText>
          </Pressable>
          {(farmerLocation || farmerCoordinates) && (
            <ThemedText style={styles.muted}>
              Current: {farmerLocation || 'Lat/Lng only'}{' '}
              {farmerCoordinates ? `(${farmerCoordinates.lat}, ${farmerCoordinates.lng})` : ''}
            </ThemedText>
          )}
        </ThemedView>

        <ThemedView style={styles.section}>
          <SectionHeader title="Potato fields" />
          {syncingFields && <ThemedText style={styles.muted}>Syncing fields…</ThemedText>}
          <View style={styles.formRow}>
            <View style={{ flex: 1 }}>
              <ThemedText type="defaultSemiBold">Field name</ThemedText>
              <TextInput
                placeholder="River block"
                value={fieldName}
                onChangeText={setFieldName}
                style={styles.input}
              />
            </View>
            <View style={styles.coordField}>
              <ThemedText type="defaultSemiBold">Size (ha)</ThemedText>
              <TextInput
                placeholder="1.5"
                value={fieldSize}
                onChangeText={setFieldSize}
                keyboardType="decimal-pad"
                style={styles.input}
              />
            </View>
          </View>
          <ThemedText type="defaultSemiBold">Stage</ThemedText>
          <View style={styles.stageRow}>
            {stageOptions.map((stage) => {
              const active = stage === fieldStage;
              return (
                <Pressable
                  key={stage}
                  style={[styles.stageChip, { borderColor: active ? accent : '#888', backgroundColor: active ? `${accent}20` : 'transparent' }]}
                  onPress={() => setFieldStage(stage)}>
                  <ThemedText style={{ color: active ? accent : undefined }}>{stage.replace('(Week', '(W')}</ThemedText>
                </Pressable>
              );
            })}
          </View>
          <ThemedText type="defaultSemiBold">Field location</ThemedText>
          <TextInput
            placeholder="Plot coordinates or village name"
            value={fieldLocation}
            onChangeText={setFieldLocation}
            style={styles.input}
          />
          <Pressable
            style={[
              styles.primaryButton,
              { backgroundColor: accent, opacity: fieldName && fieldSize && !creatingField ? 1 : 0.5 },
            ]}
            disabled={!fieldName || !fieldSize || creatingField}
            onPress={handleAddField}>
            <ThemedText type="defaultSemiBold" style={{ color: '#fff' }}>
              {creatingField ? 'Saving…' : 'Add field'}
            </ThemedText>
          </Pressable>
          <View style={styles.fieldsList}>
            {fields.map((field) => (
              <ThemedView key={field.id} style={[styles.fieldCard, { borderColor: accent }]}>
                <View style={styles.fieldHeader}>
                  <ThemedText type="defaultSemiBold">{field.name}</ThemedText>
                  <ThemedText>{field.sizeHa} ha</ThemedText>
                </View>
                <ThemedText style={styles.muted}>{field.location}</ThemedText>
                <ThemedText>{field.stage}</ThemedText>
                <Link href="/(tabs)/advisory">
                  <ThemedText type="link">View stage guidance</ThemedText>
                </Link>
              </ThemedView>
            ))}
          </View>
        </ThemedView>

        <ThemedView style={styles.section}>
          <SectionHeader title="Crop pulse" actionLabel="View timeline" href="/(tabs)/advisory" />
          <View style={styles.metricsRow}>
            {stageInsights.map((item) => (
              <ThemedView key={item.label} style={styles.metricCard}>
                <ThemedText type="defaultSemiBold">{item.label}</ThemedText>
                <ThemedText>{item.value}</ThemedText>
              </ThemedView>
            ))}
          </View>
        </ThemedView>

        <ThemedView style={styles.section}>
          <SectionHeader title="Quick actions" />
          <View style={styles.actionsRow}>
            {quickActions.map((action) => (
              <Link key={action.title} href={action.href} asChild>
                <View style={styles.actionCard}>
                  <IconSymbol name={action.icon} size={26} color={accent} style={styles.actionIcon} />
                  <ThemedText type="defaultSemiBold">{action.title}</ThemedText>
                  <ThemedText style={styles.actionSubtitle}>{action.subtitle}</ThemedText>
                </View>
              </Link>
            ))}
          </View>
        </ThemedView>

        <ThemedView style={styles.section}>
          <SectionHeader title="Advisory alerts" />
          {alerts.map((alert) => (
            <ThemedView key={alert.title} style={styles.alertCard}>
              <IconSymbol name="bell.badge.fill" size={20} color={accent} />
              <View style={styles.alertContent}>
                <ThemedText type="defaultSemiBold">{alert.title}</ThemedText>
                <ThemedText>{alert.detail}</ThemedText>
              </View>
            </ThemedView>
          ))}
        </ThemedView>
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionHeader({
  title,
  actionLabel,
  href,
}: {
  title: string;
  actionLabel?: string;
  href?: string;
}) {
  if (!actionLabel || !href) {
    return <ThemedText type="subtitle">{title}</ThemedText>;
  }

  return (
    <View style={styles.headerRow}>
      <ThemedText type="subtitle">{title}</ThemedText>
      <Link href={href}>
        <ThemedText type="link">{actionLabel}</ThemedText>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    padding: 16,
    gap: 16,
  },
  hero: {
    padding: 20,
    borderRadius: 16,
    gap: 8,
  },
  heroSubtitle: {
    opacity: 0.8,
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: 12,
  },
  heroImage: {
    height: 140,
    width: '100%',
    borderRadius: 16,
    marginTop: 12,
  },
  section: {
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  formRow: {
    flexDirection: 'row',
    gap: 12,
  },
  coordField: {
    flex: 1,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d0d7de',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 4,
  },
  primaryButton: {
    marginTop: 8,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  muted: {
    opacity: 0.7,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metricCard: {
    flexBasis: '48%',
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCard: {
    flexBasis: '30%',
    minWidth: 100,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  actionIcon: {
    marginBottom: 4,
  },
  actionSubtitle: {
    opacity: 0.7,
  },
  stageRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  stageChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  fieldsList: {
    gap: 12,
  },
  fieldCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  fieldHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  alertCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    alignItems: 'flex-start',
  },
  alertContent: {
    flex: 1,
    gap: 4,
  },
});
