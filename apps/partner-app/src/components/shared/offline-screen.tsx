import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import * as Network from 'expo-network';
import { WifiOff } from 'lucide-react-native';

import { Button } from '@/components/shared/ui/button';
import { queryClient } from '@/lib/shared/rpc';
import { useTheme } from '@/lib/shared/use-theme';

// Unknown (undefined) counts as online, so the screen never flashes while the first check runs.
const isOnline = (s: Network.NetworkState) => s.isConnected !== false && s.isInternetReachable !== false;

/** Covers the app while the phone has no internet, with a Retry button. Data reloads once it is back. */
export function OfflineScreen() {
  const theme = useTheme();
  const net = Network.useNetworkState();
  const [checking, setChecking] = useState(false);
  const [stillOff, setStillOff] = useState(false);
  // A Retry result holds only until the next network event replaces `net`.
  const [retried, setRetried] = useState<{ for: Network.NetworkState; online: boolean } | null>(null);
  const online = retried?.for === net ? retried.online : isOnline(net);

  // Back online: reload what failed while offline.
  const was = useRef(online);
  useEffect(() => {
    if (online && !was.current) void queryClient.invalidateQueries();
    was.current = online;
  }, [online]);

  const retry = async () => {
    setChecking(true);
    const ok = await Network.getNetworkStateAsync().then(isOnline, () => false);
    setChecking(false);
    setStillOff(!ok);
    setRetried({ for: net, online: ok });
  };

  if (online) return null;
  return (
    <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(200)} style={[StyleSheet.absoluteFill, styles.screen, { backgroundColor: theme.bg }]}>
      <View style={[styles.icon, { backgroundColor: theme.field }]}>
        <WifiOff size={36} color={theme.muted} strokeWidth={2} />
      </View>
      <Text role="alert" style={[styles.title, { color: theme.fg }]}>
        No internet
      </Text>
      <Text style={[styles.body, { color: theme.muted }]}>Check your Wi-Fi or mobile data, then try again.</Text>
      <View style={styles.action}>
        <Button label="Retry" onPress={() => void retry()} loading={checking} />
      </View>
      {stillOff && !checking ? <Text style={[styles.note, { color: theme.danger }]}>Still no internet</Text> : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, zIndex: 1000, elevation: 1000 },
  icon: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '800', letterSpacing: -0.4, marginTop: 20 },
  body: { fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 8 },
  action: { alignSelf: 'stretch', marginTop: 28 },
  note: { fontSize: 13.5, fontWeight: '600', marginTop: 14 },
});
