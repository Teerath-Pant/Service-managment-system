import { useEffect, useRef } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeInDown, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Check, MapPin, Wallet } from 'lucide-react-native';

import { Button } from '@/components/shared/ui/button';
import { useTheme } from '@/lib/shared/use-theme';
import { useMyBooking } from '@/lib/shared/bookings';
import { SuccessMark } from '@/components/user/checkout/success-mark';
import { dayLabel, money, timeLabel } from '@/lib/shared/format';

// Original two-note chime made for this app.
const CHIME = require('@/assets/sounds/payment-success.wav');

type StepState = 'done' | 'next' | 'todo';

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
  const total = money(Number(b.totalAmount));
  const card = [styles.card, { backgroundColor: theme.field }];
  const steps: { title: string; note: string; state: StepState }[] = [
    { title: 'Booking placed', note: 'Just now', state: 'done' },
    { title: 'Professional assigned', note: 'You get a notification once someone is on it', state: 'next' },
    { title: 'Service at your home', note: `${dayLabel(when)}, ${timeLabel(when)}`, state: 'todo' },
    { title: 'Pay after the service', note: `${total} by cash or UPI`, state: 'todo' },
  ];

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      {/* Soft green wash behind the tick, fading into the page. */}
      <LinearGradient colors={[theme.goodSoft, theme.bg]} style={[styles.wash, { height: insets.top + 330 }]} pointerEvents="none" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingTop: insets.top }]}>
        <View style={styles.hero}>
          <SuccessMark />
          <Animated.Text entering={FadeInDown.delay(250).duration(400)} role="heading" style={[styles.title, { color: theme.fg }]}>
            Booking placed!
          </Animated.Text>
          <Animated.Text entering={FadeInDown.delay(320).duration(400)} style={[styles.subtitle, { color: theme.muted }]}>
            Sit back. We’ll assign a trusted professional and keep you posted.
          </Animated.Text>
          <Animated.View entering={FadeInDown.delay(380).duration(400)} style={[styles.idPill, { backgroundColor: theme.surface }]}>
            <Text style={[styles.idLabel, { color: theme.muted }]}>Booking ID</Text>
            <Text style={[styles.idValue, { color: theme.fg }]}>{b.bookingNumber}</Text>
          </Animated.View>
        </View>

        {/* When and where, with a calendar tile. */}
        <Animated.View entering={FadeInDown.delay(440).duration(400)} style={[card, styles.visit]}>
          <View style={[styles.dateTile, { backgroundColor: theme.brandSoft }]}>
            <Text style={[styles.dateMonth, { color: theme.brandInk }]}>{when.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase()}</Text>
            <Text style={[styles.dateDay, { color: theme.brandInk }]}>{when.getDate()}</Text>
          </View>
          <View style={styles.flex}>
            <Text style={[styles.kicker, { color: theme.muted }]}>VISIT</Text>
            <Text style={[styles.visitTime, { color: theme.fg }]}>
              {dayLabel(when)}, {timeLabel(when)}
            </Text>
            <View style={styles.address}>
              <MapPin size={13} color={theme.muted} strokeWidth={2.2} />
              <Text numberOfLines={1} style={[styles.addressText, { color: theme.muted }]}>
                {b.address.label ?? 'Address'} · {b.address.addressLine1}, {b.address.city}
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* What happens next. */}
        <Animated.View entering={FadeInDown.delay(500).duration(400)} style={card}>
          <Text style={[styles.kicker, styles.cardHead, { color: theme.muted }]}>WHAT HAPPENS NEXT</Text>
          {steps.map((s, i) => (
            <View key={s.title} style={styles.step}>
              <View style={styles.rail}>
                <StepDot state={s.state} />
                {i < steps.length - 1 ? <View style={[styles.connector, { backgroundColor: s.state === 'done' ? theme.good : theme.track }]} /> : null}
              </View>
              <View style={[styles.flex, styles.stepText]}>
                <Text style={[styles.stepTitle, { color: s.state === 'todo' ? theme.muted : theme.fg }]}>{s.title}</Text>
                <Text style={[styles.stepNote, { color: s.state === 'next' ? theme.icon : theme.muted }]}>{s.note}</Text>
              </View>
            </View>
          ))}
        </Animated.View>

        {/* What was booked and what it costs. */}
        <Animated.View entering={FadeInDown.delay(560).duration(400)} style={card}>
          <Text style={[styles.kicker, styles.cardHead, { color: theme.muted }]}>ORDER SUMMARY</Text>
          <View style={styles.items}>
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
          <View style={[styles.divider, { backgroundColor: theme.track }]} />
          <View style={styles.line}>
            <Text style={[styles.totalLabel, { color: theme.fg }]}>Total</Text>
            <Text style={[styles.total, { color: theme.fg }]}>{total}</Text>
          </View>
          <View style={[styles.payChip, { backgroundColor: theme.goodSoft }]}>
            <Wallet size={14} color={theme.good} strokeWidth={2.3} />
            <Text style={[styles.payText, { color: theme.good }]}>Nothing to pay now · pay after the service</Text>
          </View>
        </Animated.View>
      </ScrollView>

      <View style={[styles.bar, { paddingBottom: insets.bottom + 10, borderTopColor: theme.line, backgroundColor: theme.bg }]}>
        <View style={styles.flex}>
          <Button label="Done" variant="outline" onPress={() => router.replace('/bookings')} />
        </View>
        <View style={styles.wide}>
          <Button label="View booking" onPress={() => router.replace({ pathname: '/booking/[id]', params: { id: b.id } })} />
        </View>
      </View>
    </View>
  );
}

/** Green tick when done, a pulsing blue dot for the step in progress, an empty ring for later. */
function StepDot({ state }: { state: StepState }) {
  const theme = useTheme();
  if (state === 'done') {
    return (
      <View style={[styles.dot, { backgroundColor: theme.good }]}>
        <Check size={12} color={theme.onPrimary} strokeWidth={3.4} />
      </View>
    );
  }
  if (state === 'next') return <PulseDot color={theme.icon} soft={theme.iconSoft} />;
  return <View style={[styles.dot, styles.ring, { borderColor: theme.track }]} />;
}

function PulseDot({ color, soft }: { color: string; soft: string }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withRepeat(withTiming(1, { duration: 1400, easing: Easing.out(Easing.quad) }), -1));
  }, [t]);
  const halo = useAnimatedStyle(() => ({ opacity: 1 - t.get(), transform: [{ scale: 1 + 0.8 * t.get() }] }));
  return (
    <View style={[styles.dot, { backgroundColor: soft }]}>
      <Animated.View style={[styles.dot, styles.halo, { backgroundColor: soft }, halo]} />
      <View style={[styles.core, { backgroundColor: color }]} />
    </View>
  );
}

const DOT = 22;

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  wide: { flex: 1.5 },
  wash: { position: 'absolute', top: 0, left: 0, right: 0 },
  content: { paddingHorizontal: 16, paddingBottom: 24, gap: 12 },
  hero: { alignItems: 'center', paddingTop: 8, paddingBottom: 12 },
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.9, marginTop: -4 },
  subtitle: { fontSize: 14.5, lineHeight: 21, marginTop: 6, textAlign: 'center', maxWidth: 290 },
  idPill: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14, paddingHorizontal: 14, height: 34, borderRadius: 17 },
  idLabel: { fontSize: 12.5, fontWeight: '600' },
  idValue: { fontSize: 13.5, fontWeight: '800', letterSpacing: 0.3, fontVariant: ['tabular-nums'] },
  card: { borderRadius: 18, padding: 16 },
  cardHead: { marginBottom: 12 },
  kicker: { fontSize: 11.5, fontWeight: '700', letterSpacing: 0.8 },
  visit: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  dateTile: { width: 58, height: 62, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  dateMonth: { fontSize: 11.5, fontWeight: '800', letterSpacing: 0.8 },
  dateDay: { fontSize: 24, fontWeight: '800', letterSpacing: -0.6, marginTop: -1, fontVariant: ['tabular-nums'] },
  visitTime: { fontSize: 16.5, fontWeight: '800', letterSpacing: -0.3, marginTop: 3 },
  address: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  addressText: { flex: 1, fontSize: 13 },
  step: { flexDirection: 'row', gap: 12 },
  rail: { width: DOT, alignItems: 'center' },
  connector: { width: 2, flex: 1, minHeight: 16, marginVertical: 3, borderRadius: 1 },
  stepText: { paddingBottom: 16, paddingTop: 1 },
  stepTitle: { fontSize: 14.5, fontWeight: '700' },
  stepNote: { fontSize: 12.5, marginTop: 2 },
  dot: { width: DOT, height: DOT, borderRadius: DOT / 2, alignItems: 'center', justifyContent: 'center' },
  ring: { borderWidth: 2 },
  halo: { position: 'absolute' },
  core: { width: 10, height: 10, borderRadius: 5 },
  items: { gap: 10 },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  name: { flex: 1, fontSize: 14, fontWeight: '600' },
  price: { fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 14 },
  totalLabel: { fontSize: 15, fontWeight: '800' },
  total: { fontSize: 18, fontWeight: '800', letterSpacing: -0.3, fontVariant: ['tabular-nums'] },
  payChip: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 14, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 12 },
  payText: { flex: 1, fontSize: 12.5, fontWeight: '700' },
  bar: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth },
});
