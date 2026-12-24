import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'
import { dayKey, upcomingPrayers, type Prefs } from '../../lib/salah'

const CHANNEL = 'prayers'

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  })
}

export async function allowReminders() {
  if (Platform.OS === 'web') return false
  // Android only shows the permission prompt once a channel exists.
  if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync(CHANNEL, { name: 'Prayer times', importance: Notifications.AndroidImportance.HIGH })
  return (await Notifications.requestPermissionsAsync()).granted
}

// shortcut: reminders cover 10 days (iOS keeps at most 64) and renew when the app opens, use a background task if people go longer without opening it
export async function scheduleReminders(prefs: Prefs) {
  if (Platform.OS === 'web') return
  await Notifications.cancelAllScheduledNotificationsAsync()
  if (!prefs.reminders) return
  for (const { key, name, reminder, time } of upcomingPrayers(prefs, new Date(), 10)) {
    await Notifications.scheduleNotificationAsync({
      identifier: `${dayKey(time)}-${key}`, // a fixed id, so overlapping runs cannot create duplicates
      content: { title: `Time for ${name}`, body: reminder },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: time, channelId: CHANNEL },
    })
  }
}
