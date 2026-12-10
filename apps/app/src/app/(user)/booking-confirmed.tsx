import { useEffect, useRef } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { CalendarClock, MapPin, UserRoundCheck, Wallet } from 'lucide-react-native';

import { Button } from '@/components/shared/ui/button';
import { useTheme } from '@/lib/shared/use-theme';
import { useMyBooking } from '@/lib/shared/bookings';
import { InfoCard } from '@/components/shared/info-card';
import { SuccessMark } from '@/components/user/checkout/success-mark';
import { dayLabel, money, timeLabel } from '@/lib/shared/format';

// Original two-note chime made for this app.
const CHIME = require('@/assets/sounds/payment-success.wav');

/** Shown right after a booking is placed; our team then assigns a professional. */
export default function BookingConfirmedScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const booking = useMyBooking(id);
  const chime = useAudioPlayer(CHIME);
  const { isLoaded } = useAudioPlayerStatus(chime);
  const celebrated = useRef(false);
  const b = booking.data;

  // Chime and a success buzz once, as the tick draws in. The chime respects the iOS silent switch.
  useEffect(() => {
    if (!b || !isLoaded || celebrated.current) return;
    celebrated.current = true;
    setAudioModeAsync({ playsInSilentMode: false })
      .catch(() => {})
      .finally(() => chime.play());
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, [b, isLoaded, chime]);

  if (booking.isError) return <Redirect href="/bookings" />;
  if (!b) {
    return (
      <View style={[styles.screen, styles.center, { backgroundColor: theme.bg }]}>
        <ActivityIndicator color={theme.muted} />
      </View>
    );
  }

  const when = new Date(b.scheduledAt);
  const card = [styles.card, { backgroundColor: theme.surface, borderColor: theme.line }];

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <SuccessMark />
          <Animated.Text entering={FadeInDown.delay(250).duration(400)} role="heading" style={[styles.title, { color: theme.fg }]}>
            Booking placed
          </Animated.Text>
          <Animated.Text entering={FadeInDown.delay(320).duration(400)} style={[styles.subtitle, { color: theme.muted }]}>
            Booking ID {b.bookingNumber}
          </Animated.Text>
        </View>

        <Animated.View entering={FadeInDown.delay(400).duration(400)} style={styles.cards}>
          <View style={card}>
            {b.items.map((i) => (
              <View key={i.id} style={styles.line}>
                <Text numberOfLines={1} style={[styles.name, { color: theme.fg }]}>
                  {i.packageName}
                  {i.quantity > 1 ? <Text style={{ color: theme.muted }}> × {i.quantity}</Text> : null}
                </Text>
                <Text style={[styles.price, { color: theme.fg }]}>{money(Number(i.totalPrice))}</Text>
              </View>
            ))}
          </View>
          <InfoCard
            rows={[
              { icon: CalendarClock, title: `${dayLabel(when)}, ${timeLabel(when)}`, note: 'Visit time' },
              { icon: MapPin, title: `${b.address.label ?? 'Address'} · ${b.address.addressLine1}`, note: `${b.address.city} ${b.address.postalCode}` },
              { icon: UserRoundCheck, title: 'Our team assigns a professional', note: 'You get a notification once someone is on it' },
              { icon: Wallet, title: `Pay ${money(Number(b.totalAmount))} after the service`, note: 'Cash or UPI to the professional' },
            ]}
          />
        </Animated.View>
      </ScrollView>

      <View style={[styles.bar, { paddingBottom: insets.bottom + 10 }]}>
        <Button label="View booking" onPress={() => router.replace({ pathname: '/booking/[id]', params: { id: b.id } })} />
        <Button label="Done" variant="outline" onPress={() => router.replace('/bookings')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: 16, paddingBottom: 24 },
  hero: { alignItems: 'center', paddingTop: 24, paddingBottom: 20 },
  title: { fontSize: 27, fontWeight: '800', letterSpacing: -0.9, marginTop: 4 },
  subtitle: { fontSize: 14, marginTop: 6, fontVariant: ['tabular-nums'] },
  cards: { gap: 10 },
  card: { padding: 14, borderRadius: 18, borderWidth: 1, gap: 12 },
  line: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  name: { flex: 1, fontSize: 14, fontWeight: '700' },
  price: { fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] },
  bar: { paddingHorizontal: 16, paddingTop: 12, gap: 10 },
});
