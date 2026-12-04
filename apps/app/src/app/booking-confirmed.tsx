import { useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import * as Haptics from 'expo-haptics';

import { OrderInfoCard } from '@/components/order-info-card';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/hooks/use-theme';
import { OrderLines } from '@/screens/checkout/components/order-lines';
import { SuccessMark } from '@/screens/checkout/components/success-mark';
import { useAppStore } from '@/store/app-store';

// Original two-note chime made for this app.
const CHIME = require('@/assets/sounds/payment-success.wav');

export default function BookingConfirmedScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const order = useAppStore().orders.find((o) => o.id === orderId);
  const chime = useAudioPlayer(CHIME);
  const { isLoaded } = useAudioPlayerStatus(chime);
  const celebrated = useRef(false);

  // Chime and a success buzz once, as the tick draws in. The chime respects the iOS silent switch.
  useEffect(() => {
    if (!order || !isLoaded || celebrated.current) return;
    celebrated.current = true;
    setAudioModeAsync({ playsInSilentMode: false })
      .catch(() => {})
      .finally(() => chime.play());
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, [order, isLoaded, chime]);

  if (!order) return <Redirect href="/home" />;

  const card = [styles.card, { backgroundColor: theme.surface, borderColor: theme.line }];

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <SuccessMark />
          <Animated.Text entering={FadeInDown.delay(250).duration(400)} role="heading" style={[styles.title, { color: theme.fg }]}>
            Booking confirmed
          </Animated.Text>
          <Animated.Text entering={FadeInDown.delay(320).duration(400)} style={[styles.subtitle, { color: theme.muted }]}>
            Booking ID {order.id}
          </Animated.Text>
        </View>

        <Animated.View entering={FadeInDown.delay(400).duration(400)} style={styles.cards}>
          <View style={card}>
            <OrderLines items={order.items} />
          </View>

          <OrderInfoCard order={order} />
        </Animated.View>
      </ScrollView>

      <View style={[styles.bar, { paddingBottom: insets.bottom + 10 }]}>
        <Button label="View booking" onPress={() => router.replace({ pathname: '/booking/[id]', params: { id: order.id } })} />
        <Button label="Back to home" variant="outline" onPress={() => router.back()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 16, paddingBottom: 24 },
  hero: { alignItems: 'center', paddingTop: 24, paddingBottom: 20 },
  title: { fontSize: 27, fontWeight: '800', letterSpacing: -0.9, marginTop: 4 },
  subtitle: { fontSize: 14, marginTop: 6, fontVariant: ['tabular-nums'] },
  cards: { gap: 10 },
  card: { padding: 14, borderRadius: 18, borderWidth: 1 },
  bar: { paddingHorizontal: 16, paddingTop: 12, gap: 10 },
});
