import * as Notifications from 'expo-notifications';

import { CropStage } from '@/constants/stages';

export async function ensureNotificationPermissions() {
  const settings = await Notifications.getPermissionsAsync();
  if (
    settings.granted ||
    settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
  ) {
    return true;
  }

  const finalStatus = await Notifications.requestPermissionsAsync();
  return (
    finalStatus.granted ||
    finalStatus.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
  );
}

export async function scheduleStageNotifications(stages: CropStage[]) {
  await Notifications.cancelAllScheduledNotificationsAsync();

  for (const stage of stages) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `${stage.title} advisory`,
        body: stage.tasks[0] ?? 'Check AgriSphere for next actions.',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: stage.notifyMinutesFromNow * 60,
        repeats: false,
      },
    });
  }
}

export async function cancelStageNotifications() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

