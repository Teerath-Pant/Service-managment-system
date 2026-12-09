import { Platform } from 'react-native';
import * as Location from 'expo-location';

/**
 * The phone's position, after location permission is granted.
 * Right after the permission prompt, Android often has no fix yet (or location is switched off),
 * so the first high-accuracy read throws. Then: ask to switch location on, take the last known
 * position if there is one, else wait for a balanced-accuracy fix.
 */
export async function currentPosition() {
  try {
    return await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
  } catch {
    // Shows the system "Turn on location" prompt; throws if the user says no.
    if (Platform.OS === 'android') await Location.enableNetworkProviderAsync();
    return (await Location.getLastKnownPositionAsync()) ?? (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
  }
}
