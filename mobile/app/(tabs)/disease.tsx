import { Image } from 'expo-image';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type Finding = {
  id: string;
  disease: string;
  confidence: number;
  recommendation: string;
  timestamp: string;
};

const HISTORY: Finding[] = [
  {
    id: '1',
    disease: 'Late blight',
    confidence: 0.82,
    recommendation: 'Apply Ridomil Gold + Mancozeb tank mix within 48 hours.',
    timestamp: '2 days ago',
  },
  {
    id: '2',
    disease: 'Nutrient deficiency',
    confidence: 0.64,
    recommendation: 'Top dress with CAN (200 kg/ha) and monitor leaf color.',
    timestamp: '1 week ago',
  },
];

const diseaseHeroImage =
  'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=1200&q=60';

export default function DiseaseScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const accent = Colors[colorScheme].tint;
  const [isUploading, setIsUploading] = useState(false);

  const handleCapture = () => {
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      Alert.alert(
        'Scan queued',
        'Leaf image capture will trigger the CNN model once connectivity is available.',
      );
    }, 600);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: Colors[colorScheme].background }]}>
      <ThemedView style={styles.container}>
        <Image source={{ uri: diseaseHeroImage }} style={styles.diseaseImage} contentFit="cover" />
        <ThemedText type="title">Disease detection</ThemedText>
        <ThemedText style={styles.subtitle}>
          Capture potato leaf images for CNN-based diagnoses + expert playbook actions.
        </ThemedText>

        <View style={styles.captureRow}>
          <ActionButton
            icon="camera.viewfinder"
            label={isUploading ? 'Capturing...' : 'Capture leaf photo'}
            onPress={handleCapture}
            accent={accent}
            disabled={isUploading}
          />
          <ActionButton
            icon="paperplane.fill"
            label="Upload from gallery"
            onPress={() =>
              Alert.alert('Coming soon', 'Gallery upload + offline queue will be added later.')
            }
            accent={accent}
            outline
          />
        </View>

        <ThemedText type="subtitle">Recent findings</ThemedText>
        {HISTORY.map((finding) => (
          <ThemedView
            key={finding.id}
            style={[styles.findingCard, { backgroundColor: Colors[colorScheme].surface }]}>
            <View style={styles.findingHeader}>
              <ThemedText type="defaultSemiBold">{finding.disease}</ThemedText>
              <ThemedText>{(finding.confidence * 100).toFixed(0)}% confidence</ThemedText>
            </View>
            <ThemedText>{finding.recommendation}</ThemedText>
            <View style={styles.findingFooter}>
              <IconSymbol name="bell.badge.fill" color={accent} size={16} />
              <ThemedText>{finding.timestamp}</ThemedText>
            </View>
          </ThemedView>
        ))}
      </ThemedView>
    </SafeAreaView>
  );
}

function ActionButton({
  icon,
  label,
  onPress,
  accent,
  outline,
  disabled,
}: {
  icon: Parameters<typeof IconSymbol>[0]['name'];
  label: string;
  onPress: () => void;
  accent: string;
  outline?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.actionButton,
        outline
          ? { borderColor: accent, borderWidth: 1 }
          : { backgroundColor: accent },
        disabled && { opacity: 0.6 },
      ]}>
      <IconSymbol name={icon} color={outline ? accent : '#fff'} size={18} />
      <ThemedText
        type="defaultSemiBold"
        style={{ color: outline ? accent : '#fff', textAlign: 'center' }}>
        {label}
      </ThemedText>
    </Pressable>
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
  diseaseImage: {
    width: '100%',
    height: 160,
    borderRadius: 20,
  },
  subtitle: {
    opacity: 0.7,
  },
  captureRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    gap: 8,
  },
  findingCard: {
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  findingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  findingFooter: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
});

