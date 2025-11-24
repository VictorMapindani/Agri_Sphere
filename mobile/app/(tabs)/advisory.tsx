import React, { useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { POTATO_STAGES, CropStage } from '@/constants/stages';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAppStore } from '@/store/use-app-store';
import { ensureNotificationPermissions, scheduleStageNotifications } from '@/utils/notifications';

export default function AdvisoryScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const accent = Colors[colorScheme].tint;
  const notificationsEnabled = useAppStore((state) => state.notificationsEnabled);
  const setNotificationsEnabled = useAppStore((state) => state.setNotificationsEnabled);
  const [status, setStatus] = useState<string | null>(null);

  const handleSchedule = async () => {
    const granted = await ensureNotificationPermissions();
    if (!granted) {
      Alert.alert('Permission required', 'Enable notifications in system settings to receive crop stage alerts.');
      return;
    }
    await scheduleStageNotifications(POTATO_STAGES);
    setNotificationsEnabled(true);
    setStatus('Stage notifications scheduled. You can reschedule anytime.');
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: Colors[colorScheme].background }]}>
      <ThemedView style={styles.container}>
        <ThemedText type="title">Potato crop advisory</ThemedText>
        <ThemedText style={styles.subtitle}>
          Generated from localized agronomy playbooks + field telemetry.
        </ThemedText>
        <Pressable
          style={[styles.notificationButton, { borderColor: accent }]}
          onPress={handleSchedule}>
          <IconSymbol name="bell.badge.fill" size={18} color={accent} />
          <ThemedText type="defaultSemiBold">
            {notificationsEnabled ? 'Reschedule stage notifications' : 'Enable stage notifications'}
          </ThemedText>
        </Pressable>
        {status && <ThemedText style={styles.statusMessage}>{status}</ThemedText>}
        <FlatList
          data={POTATO_STAGES}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <StageCard stage={item} accent={accent} />}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
        />
      </ThemedView>
    </SafeAreaView>
  );
}

function StageCard({ stage, accent }: { stage: CropStage; accent: string }) {
  const scheme = useColorScheme() ?? 'light';

  return (
    <ThemedView style={[styles.card, { backgroundColor: Colors[scheme].surface }]}>
      <View style={styles.cardHeader}>
        <ThemedText type="defaultSemiBold">{stage.title}</ThemedText>
        <View style={[styles.statusPill, { backgroundColor: stage.completed ? accent : 'transparent', borderColor: accent }]}>
          <IconSymbol
            name={stage.completed ? 'leaf.fill' : 'chevron.right'}
            size={16}
            color={stage.completed ? '#fff' : accent}
          />
          <ThemedText style={[styles.statusText, { color: stage.completed ? '#fff' : accent }]}>
            {stage.completed ? 'Done' : 'Pending'}
          </ThemedText>
        </View>
      </View>
      <ThemedText style={styles.window}>{stage.window}</ThemedText>
      {stage.tasks.map((task) => (
        <View key={task} style={styles.taskRow}>
          <View style={[styles.bullet, { backgroundColor: accent }]} />
          <ThemedText>{task}</ThemedText>
        </View>
      ))}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  subtitle: {
    opacity: 0.7,
  },
  list: {
    paddingVertical: 8,
  },
  notificationButton: {
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  statusMessage: {
    fontStyle: 'italic',
  },
  card: {
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusText: {
    fontSize: 12,
  },
  window: {
    fontStyle: 'italic',
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});

