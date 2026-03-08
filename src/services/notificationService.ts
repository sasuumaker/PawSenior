import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'
import { medRepo } from '@/src/db/repositories'

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
})

export async function requestPermissions(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync()
  if (existing === 'granted') return true

  const { status } = await Notifications.requestPermissionsAsync()
  return status === 'granted'
}

export async function scheduleAllMedReminders(): Promise<void> {
  // Cancel all existing scheduled notifications
  await Notifications.cancelAllScheduledNotificationsAsync()

  const meds = await medRepo.findAllActive()

  for (const med of meds) {
    for (const timeStr of med.schedule_times) {
      const [hours, minutes] = timeStr.split(':').map(Number)
      if (isNaN(hours) || isNaN(minutes)) continue

      await Notifications.scheduleNotificationAsync({
        content: {
          title: `💊 ${med.pet_name}'s medication`,
          body: `Time to give ${med.name} (${med.dosage}) to ${med.pet_name}`,
          data: { medicationId: med.id, petName: med.pet_name },
          categoryIdentifier: 'medication',
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: hours,
          minute: minutes,
        },
      })
    }
  }
}

export async function setupNotificationCategories(): Promise<void> {
  if (Platform.OS === 'ios') {
    await Notifications.setNotificationCategoryAsync('medication', [
      {
        identifier: 'TOOK_IT',
        buttonTitle: 'Took it ✓',
        options: { opensAppToForeground: false },
      },
      {
        identifier: 'SNOOZE',
        buttonTitle: '15min later',
        options: { opensAppToForeground: false },
      },
    ])
  }
}

export async function initNotifications(): Promise<void> {
  const granted = await requestPermissions()
  if (!granted) return
  await setupNotificationCategories()
  await scheduleAllMedReminders()
}
