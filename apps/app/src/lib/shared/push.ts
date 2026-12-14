// Phone push notifications (expo-notifications). The server sends them when it
// saves an in-app notification (apps/server/src/modules/notifications/push.ts).
// Remote push does not work in Expo Go on Android: use a development build.
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { useSessionUser } from '@/lib/shared/auth-client';
import { client, queryClient, rpc } from '@/lib/shared/rpc';

// While the app is open the bell updates by itself, so show the banner too.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

let registeredToken: string | null = null;

/** Asks for permission and returns this phone's Expo push token, or null. */
async function getPushToken(): Promise<string | null> {
  // Push needs a real phone (or an emulator with Google Play).
  if (!Device.isDevice && Platform.OS !== 'android') return null;

  // Android 13+ asks for permission only once a channel exists.
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: AndroidImportance.MAX,
    });
  }

  const current = await Notifications.getPermissionsAsync();
  const granted = current.granted || (await Notifications.requestPermissionsAsync()).granted;
  if (!granted) return null;

  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  if (!projectId) return null;
  return (await Notifications.getExpoPushTokenAsync({ projectId })).data;
}

async function register() {
  try {
    const pushToken = await getPushToken();
    if (!pushToken || pushToken === registeredToken) return;
    await client.notifications.registerPushToken({
      pushToken,
      deviceType: Platform.OS === 'ios' ? 'ios' : 'android',
    });
    registeredToken = pushToken;
  } catch (error) {
    // Push is optional: no network, no Google Play, a missing project id...
    console.warn('[push] not registered', error);
  }
}

/** Call before signing out so this phone stops getting the old account's pushes. */
export async function unregisterPush() {
  const pushToken = registeredToken;
  registeredToken = null;
  if (!pushToken) return;
  try {
    await client.notifications.unregisterPushToken({ pushToken });
  } catch {
    // The server drops dead tokens by itself.
  }
}

const refreshNotifications = () => queryClient.invalidateQueries({ queryKey: rpc.notifications.key() });

/**
 * Mount once, inside the providers. Registers the phone once a user is signed
 * in, refreshes the bell when a push arrives, and opens the inbox on a tap.
 */
export function usePushNotifications() {
  const { user } = useSessionUser();
  const userId = user?.id;
  // undefined: not known yet, null: the app was not opened from a push.
  const lastResponse = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (userId) void register();
  }, [userId]);

  useEffect(() => {
    const received = Notifications.addNotificationReceivedListener(() => void refreshNotifications());
    return () => received.remove();
  }, []);

  // A tap on a push, also the one that launched the app.
  useEffect(() => {
    if (!lastResponse || lastResponse.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    void refreshNotifications();
    router.push('/notifications');
  }, [lastResponse]);
}
