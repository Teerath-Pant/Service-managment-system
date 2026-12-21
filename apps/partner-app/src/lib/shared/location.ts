import { Platform } from 'react-native';
import * as Location from 'expo-location';

/** How long to wait for a GPS-grade fix before settling for a rougher one. */
const HIGH_FIX_MS = 8000;
const BALANCED_FIX_MS = 15_000;
/** A recent, reasonably precise position is enough (the server allows 500 m around an address). */
const RECENT_FIX = { maxAge: 2 * 60_000, requiredAccuracy: 500 };

/**
 * getCurrentPositionAsync has no timeout of its own and, inside a building, can wait for a GPS fix that
 * never comes. The partner marks "arrived" at the customer's home, so that is the usual case.
 */
const withTimeout = async <T>(work: Promise<T>, ms: number): Promise<T> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  // A timer has no promise of its own to await.
  // oxlint-disable-next-line promise/avoid-new
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      reject(new Error('Timed out waiting for a location fix'));
    }, ms);
  });
  try {
    return await Promise.race([work, timeout]);
  } finally {
    clearTimeout(timer);
  }
};

/**
 * The phone's position, after location permission is granted. Permission only lets us ask: a fix can still
 * be missing (no GPS indoors, location switched off, a phone without Google Play services), so this tries,
 * in order: a high-accuracy fix that is not waited for forever; Android's "Turn on location" prompt; the last
 * known position if it is recent; a balanced fix (Wi-Fi / mobile network). Throws only if all of them fail.
 */
export async function currentPosition() {
  try {
    return await withTimeout(
      // The settings prompt comes from enableNetworkProviderAsync below, once, not from every call.
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High, mayShowUserSettingsDialog: false }),
      HIGH_FIX_MS,
    );
  } catch {
    // No fix in time or location is off: fall through to the gentler options.
  }
  if (Platform.OS === 'android') {
    try {
      await Location.enableNetworkProviderAsync();
    } catch {
      // Refusing the prompt, or a phone that cannot show it, is not the end: a recent position may still exist.
    }
  }
  const recent = await Location.getLastKnownPositionAsync(RECENT_FIX).catch(() => null);
  if (recent) {
    return recent;
  }
  return await withTimeout(
    Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced, mayShowUserSettingsDialog: false }),
    BALANCED_FIX_MS,
  );
}
