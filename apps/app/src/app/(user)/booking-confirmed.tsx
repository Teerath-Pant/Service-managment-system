import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';

import { bookingGst } from '@repo/shared/gst';
import { BillCard } from '@/components/user/bill-card';
import { ACTION_BAR_H, ActionBar } from '@/components/user/cart/action-bar';
import { CartSection } from '@/components/user/cart/cart-section';
import { OrderLines } from '@/components/shared/order-lines';
import { SuccessMark } from '@/components/user/checkout/success-mark';
import { common, SUCCESS_GREEN } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';
import { useMyBooking } from '@/lib/shared/bookings';
import { dayLabel, money, timeLabel } from '@/lib/shared/format';

// Original two-note chime made for this app.
const CHIME = require('@/assets/sounds/payment-success.wav');

// Deep green behind white text in both themes (white on #16883F is 4.6:1).
const HERO = [SUCCESS_GREEN, '#0B6630'] as const;
// The green fills the screen while the tick plays, then folds up into a header.
const HOLD_MS = 1500;
const FOLD_MS = 650;
const HERO_H = 300;
const OVERLAP = 28;

type StepState = 'done' | 'next' | 'todo';
const STEPS: { title: string; state: StepState }[] = [
  { title: 'Placed', state: 'done' },
  { title: 'Pro assigned', state: 'next' },
  { title: 'Service', state: 'todo' },
];

const enter = (ms: number) => FadeInDown.delay(ms).duration(420).easing(Easing.out(Easing.cubic));

/**
 * Shown right after a booking is placed, like Blinkit or Zomato: the screen fills green while the tick bursts in
 * with a chime, then the green folds up into a header and white cards rise in on the grey page: the visit and
 * its live status, the address, the services and the bill.
 */
export default function BookingConfirmedScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { height: windowH } = useWindowDimensions();
  const { id } = useLocalSearchParams<{ id: string }>();
  const booking = useMyBooking(id);
  const chime = useAudioPlayer(CHIME);
  const { isLoaded } = useAudioPlayerStatus(chime);
  const celebrated = useRef(false);
  const reduced = useReducedMotion();
  const [folded, setFolded] = useState(false);
  const settled = folded || reduced;
  const b = booking.data;
  const loaded = !!b;

  // 1 = full-screen green, 0 = header.
  const full = useSharedValue(reduced ? 0 : 1);
  const heroH = insets.top + HERO_H;
  // The page's real height: the window height can leave out the Android nav bar, which showed as a grey strip.
  const pageH = useSharedValue(windowH + insets.bottom);
  const heroStyle = useAnimatedStyle(() => ({ height: heroH + (pageH.get() - heroH) * full.get() }));
  useEffect(() => {
    if (!loaded || reduced) return;
    full.set(
      withDelay(HOLD_MS, withTiming(0, { duration: FOLD_MS, easing: Easing.inOut(Easing.cubic) }, (ok) => {
        if (ok) scheduleOnRN(setFolded, true);
      })),
    );
  }, [loaded, reduced, full]);
  useEffect(() => {
    if (folded) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, [folded]);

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
      // Already green, so no white page shows before the celebration.
      <View style={[styles.screen, styles.center, { backgroundColor: SUCCESS_GREEN }]}>
        <StatusBar style="light" />
        <ActivityIndicator color={common.white} />
      </View>
    );
  }

  const when = new Date(b.scheduledAt);
  const count = b.items.length === 0 ? 1 : b.items.reduce((n, i) => n + i.quantity, 0);
  const items =
    b.items.length === 0
      ? [{ id: 'visit', name: `${b.serviceName ?? 'Service'} visit`, detail: 'Service request', price: Number(b.subtotal), qty: 1 }]
      : b.items.map((i) => ({ id: i.id, name: i.packageName, price: Number(i.unitPrice), qty: i.quantity, lineTotal: Number(i.totalPrice) }));
  const gst = bookingGst(b);
  const bill = {
    subtotal: Number(b.subtotal),
    discount: Number(b.discountAmount),
    taxes: gst.amount,
    total: Number(b.totalAmount),
    taxRate: gst.rate,
    taxIncluded: gst.included,
  };
  const a = b.address;
  // Cards wait for the fold, so they rise in as the green moves up.
  const base = reduced ? 0 : HOLD_MS + 200;

  return (
    <View onLayout={(e) => pageH.set(e.nativeEvent.layout.height)} style={[styles.screen, { backgroundColor: theme.canvas }]}>
      <StatusBar style="light" />
      <ScrollView scrollEnabled={settled} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + ACTION_BAR_H + 24 }}>
        <Animated.View style={[styles.hero, heroStyle]}>
          <LinearGradient colors={HERO} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
          <View style={[styles.heroInner, { paddingTop: insets.top, paddingBottom: OVERLAP }]}>
            <SuccessMark inverse={HERO[0]} />
            <Animated.Text entering={enter(300)} role="heading" style={styles.heroTitle}>
              Booking confirmed!
            </Animated.Text>
            <Animated.Text entering={enter(380)} style={styles.heroSub}>
              <CountUp to={Number(b.totalAmount)} ms={reduced ? 0 : 1100} /> · {count} {count === 1 ? 'service' : 'services'}
            </Animated.Text>
            <Animated.View entering={enter(460)} style={styles.idPill}>
              <Text style={styles.idText}>ID {b.bookingNumber}</Text>
            </Animated.View>
          </View>
        </Animated.View>

        <View style={styles.body}>
          {/* Lead card, overlapping the green: when the visit is, and where the booking stands. */}
          <Animated.View entering={enter(base)} style={[styles.lead, { backgroundColor: theme.surface, shadowColor: theme.fg }]}>
            <View>
              <Text style={[styles.kicker, { color: theme.muted }]}>Visit scheduled</Text>
              <Text style={[styles.when, { color: theme.fg }]}>
                {dayLabel(when)}
                <Text style={{ color: theme.muted }}> · {timeLabel(when)}</Text>
              </Text>
            </View>
            <Stepper go={settled} />
          </Animated.View>

          <CartSection title="Service address" delay={base + 90}>
            <View>
              <Text style={[styles.addrTitle, { color: theme.fg }]}>{a.label ?? 'Address'}</Text>
              <Text style={[styles.addrLine, { color: theme.muted }]}>{[a.addressLine1, a.addressLine2, a.city, a.postalCode].filter(Boolean).join(', ')}</Text>
            </View>
          </CartSection>

          <CartSection title="Services booked" note={`${count} ${count === 1 ? 'service' : 'services'}`} delay={base + 180}>
            <OrderLines items={items} />
          </CartSection>

          <CartSection title="Bill summary" delay={base + 270}>
            <BillCard bill={bill} count={count} bare />
          </CartSection>

          <Animated.Text entering={enter(base + 360)} style={[styles.foot, { color: theme.muted }]}>
            Need a change? Reschedule or cancel from the booking details.
          </Animated.Text>
        </View>
      </ScrollView>

      {/* Mounted only after the fold: while waiting to animate in, this white bar flickered over the green at the nav bar. */}
      {settled ? (
        <ActionBar
          actions={[
            { label: 'Done', tone: 'ghost', onPress: () => router.replace('/bookings') },
            { label: 'View booking', onPress: () => router.replace({ pathname: '/booking/[id]', params: { id: b.id } }) },
          ]}
        />
      ) : null}
    </View>
  );
}

/**
 * The amount counting up from ₹0 with an ease-out; `ms` 0 shows it at once. Its own component, so the frame-by-frame
 * updates re-render only this text, not the whole screen while the tick and confetti play.
 */
function CountUp({ to, ms }: { to: number; ms: number }) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (ms === 0) return;
    const start = Date.now();
    let frame = 0;
    const step = () => {
      const t = Math.min(1, (Date.now() - start) / ms);
      setValue(to * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [to, ms]);
  return <Text>{money(Math.round(ms === 0 ? to : value))}</Text>;
}

/** Three steps on one line: small dots joined by a thin line, labels under the ends and the middle. */
function Stepper({ go }: { go: boolean }) {
  const theme = useTheme();
  const tone = (state: StepState) => (state === 'done' ? theme.good : state === 'next' ? theme.icon : theme.track);
  return (
    <View>
      <View style={styles.track}>
        {STEPS.map((s, i) => (
          <View key={s.title} style={[styles.trackStep, i < STEPS.length - 1 && styles.flex]}>
            <View>
              {s.state === 'next' ? <Pulse color={theme.icon} /> : null}
              <View style={[styles.dot, { backgroundColor: tone(s.state) }]} />
            </View>
            {i < STEPS.length - 1 ? <Link fill={s.state === 'done'} go={go} /> : null}
          </View>
        ))}
      </View>
      <View style={styles.labels}>
        {STEPS.map((s, i) => (
          <Text
            key={s.title}
            style={[
              styles.stepLabel,
              { textAlign: i === 0 ? 'left' : i === STEPS.length - 1 ? 'right' : 'center' },
              { color: s.state === 'todo' ? theme.muted : s.state === 'next' ? theme.icon : theme.fg },
              s.state === 'next' && styles.stepNow,
            ]}
          >
            {s.title}
          </Text>
        ))}
      </View>
    </View>
  );
}

function Pulse({ color }: { color: string }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withRepeat(withTiming(1, { duration: 1500, easing: Easing.out(Easing.quad) }), -1));
  }, [t]);
  const style = useAnimatedStyle(() => ({ opacity: 0.4 * (1 - t.get()), transform: [{ scale: 1 + 1.4 * t.get() }] }));
  return <Animated.View style={[styles.dot, styles.pulse, { backgroundColor: color }, style]} />;
}

/** Line between two dots: green and filling when done, a dashed grey line otherwise. */
function Link({ fill, go }: { fill: boolean; go: boolean }) {
  const theme = useTheme();
  const t = useSharedValue(0);
  useEffect(() => {
    if (fill && go) t.set(withDelay(300, withTiming(1, { duration: 700, easing: Easing.inOut(Easing.cubic) })));
  }, [fill, go, t]);
  const style = useAnimatedStyle(() => ({ transform: [{ scaleX: t.get() }] }));
  if (!fill) return <View style={[styles.link, { backgroundColor: theme.track }]} />;
  return (
    <View style={[styles.link, { backgroundColor: theme.track }]}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.fromLeft, { backgroundColor: theme.good }, style]} />
    </View>
  );
}

const DOT = 10;

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  // Solid green under the gradient, in case the gradient draws a frame late.
  hero: { overflow: 'hidden', backgroundColor: SUCCESS_GREEN },
  heroInner: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  heroTitle: { fontSize: 26, fontWeight: '800', letterSpacing: -0.6, color: common.white, marginTop: 2 },
  heroSub: { fontSize: 15, fontWeight: '600', color: 'rgba(255,255,255,0.88)', marginTop: 4, fontVariant: ['tabular-nums'] },
  idPill: { marginTop: 12, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.16)' },
  idText: { fontSize: 12.5, fontWeight: '700', letterSpacing: 0.4, color: common.white, fontVariant: ['tabular-nums'] },
  body: { marginTop: -OVERLAP, paddingHorizontal: 14, gap: 12 },
  lead: {
    borderRadius: 18,
    padding: 16,
    gap: 18,
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  kicker: { fontSize: 12.5, fontWeight: '600' },
  when: { fontSize: 19, fontWeight: '800', letterSpacing: -0.4, marginTop: 3 },
  track: { flexDirection: 'row', alignItems: 'center' },
  trackStep: { flexDirection: 'row', alignItems: 'center' },
  link: { flex: 1, height: 2, marginHorizontal: 4, borderRadius: 1, overflow: 'hidden' },
  fromLeft: { transformOrigin: 'left' },
  labels: { flexDirection: 'row', marginTop: 8 },
  stepLabel: { flex: 1, fontSize: 12, fontWeight: '600' },
  stepNow: { fontWeight: '700' },
  dot: { width: DOT, height: DOT, borderRadius: DOT / 2 },
  pulse: { position: 'absolute' },
  addrTitle: { fontSize: 15, fontWeight: '700' },
  addrLine: { fontSize: 13, lineHeight: 18, marginTop: 3 },
  foot: { fontSize: 12.5, textAlign: 'center', marginTop: 4, paddingHorizontal: 20 },
});
