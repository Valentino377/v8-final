import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function requestPermissionsAsync() {
  const settings = await Notifications.getPermissionsAsync();
  if (!settings.granted) {
    await Notifications.requestPermissionsAsync();
  }
}

export async function scheduleSample() {
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Charisma Mission', body: 'Try a quick mission today.' },
    trigger: { seconds: 5 },
  });
}
