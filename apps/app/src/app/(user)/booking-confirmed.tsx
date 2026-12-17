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
import { common } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';
import { useMyBooking } from '@/lib/shared/bookings';
import { dayLabel, money, timeLabel } from '@/lib/shared/format';

// Original two-note chime made for this app.
const CHIME = require('@/assets/sounds/payment-success.wav');

// Deep green behind white text in both themes (white on #16883F is 4.6:1).
const HERO = ['#16883F', '#0B6630'] as const;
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
  const shown = useCountUp(Number(b?.totalAmount ?? 0), loaded, reduced ? 0 : 1100);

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
      <View style={[styles.screen, styles.center, { backgroundColor: HERO[0] }]}>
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
              {money(Math.round(shown))} · {count} {count === 1 ? 'service' : 'services'}
            </Animated.Text>
            <Animated.View entering={enter(460)} style={styles.idPill}>
              <Text style={styles.idText}>ID {b.bookingNumber}</Text>
            </Animated.View>
          </View>
        </Animated.View>

        <View style={styles.body}>
          {/* Lead card, overlapping the green: when the visit is, and where the booking stands. */}
          <Animated.View entering={enter(base)} style={[styles.lead, { backgroundColor: theme.surface, shadowColor: theme.fg }]}>
            <Text style={[styles.kicker, { color: theme.muted }]}>VISIT SCHEDULED</Text>
            <View style={styles.whenRow}>
              <Text style={[styles.whenDay, { color: theme.fg }]}>{dayLabel(when)}</Text>
              <View style={[styles.timePill, { backgroundColor: theme.brandSoft }]}>
                <Text style={[styles.timeText, { color: theme.brandInk }]}>{timeLabel(when)}</Text>
              </View>
            </View>
            <View style={[styles.rule, { backgroundColor: theme.line }]} />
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

      <ActionBar
        delay={base + 200}
        actions={[
          { label: 'Done', tone: 'ghost', onPress: () => router.replace('/bookings') },
          { label: 'View booking', onPress: () => router.replace({ pathname: '/booking/[id]', params: { id: b.id } }) },
        ]}
      />
    </View>
  );
}

/** Counts from 0 up to `target` with an ease-out once `run` turns true; `ms` 0 shows the target at once. */
function useCountUp(target: number, run: boolean, ms: number) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!run || ms === 0) return;
    const start = Date.now();
    let frame = 0;
    const step = () => {
      const t = Math.min(1, (Date.now() - start) / ms);
      setValue(target * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, run, ms]);
  if (ms === 0) return target;
  return run ? value : 0;
}

/** Three numbered steps on one line; the done link fills green once `go` turns true. */
function Stepper({ go }: { go: boolean }) {
  const theme = useTheme();
  return (
    <View style={styles.stepper}>
      <View style={styles.track}>
        {STEPS.map((s, i) => (
          <View key={s.title} style={[styles.trackStep, i < STEPS.length - 1 && styles.flex]}>
            <StepDot state={s.state} n={i + 1} />
            {i < STEPS.length - 1 ? <Link fill={s.state === 'done'} go={go} /> : null}
          </View>
        ))}
      </View>
      <View style={styles.labels}>
        {STEPS.map((s) => (
          <Text key={s.title} style={[styles.stepLabel, { color: s.state === 'next' ? theme.icon : s.state === 'done' ? theme.fg : theme.muted }]}>
            {s.title}
          </Text>
        ))}
      </View>
    </View>
  );
}

/** Numbered dot: green tick when done, blue with a soft pulse when in progress, grey for later. */
function StepDot({ state, n }: { state: StepState; n: number }) {
  const theme = useTheme();
  const bg = state === 'done' ? theme.good : state === 'next' ? theme.icon : theme.field;
  return (
    <View>
      {state === 'next' ? <Pulse color={theme.icon} /> : null}
      <View style={[styles.dot, { backgroundColor: bg }]}>
        <Text style={[styles.dotText, { color: state === 'todo' ? theme.muted : common.white }]}>{state === 'done' ? '✓' : n}</Text>
      </View>
    </View>
  );
}

function Pulse({ color }: { color: string }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withRepeat(withTiming(1, { duration: 1500, easing: Easing.out(Easing.quad) }), -1));
  }, [t]);
  const style = useAnimatedStyle(() => ({ opacity: 0.35 * (1 - t.get()), transform: [{ scale: 1 + 0.8 * t.get() }] }));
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
  if (!fill) return <View style={[styles.link, styles.linkDash, { borderColor: theme.track }]} />;
  return (
    <View style={[styles.link, { backgroundColor: theme.track }]}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.fromLeft, { backgroundColor: theme.good }, style]} />
    </View>
  );
}

const DOT = 28;
const LABEL = 84;

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  hero: { overflow: 'hidden' },
  heroInner: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  heroTitle: { fontSize: 26, fontWeight: '800', letterSpacing: -0.6, color: common.white, marginTop: 2 },
  heroSub: { fontSize: 15, fontWeight: '600', color: 'rgba(255,255,255,0.88)', marginTop: 4, fontVariant: ['tabular-nums'] },
  idPill: { marginTop: 12, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.16)' },
  idText: { fontSize: 12.5, fontWeight: '700', letterSpacing: 0.4, color: common.white, fontVariant: ['tabular-nums'] },
  body: { marginTop: -OVERLAP, paddingHorizontal: 14, gap: 12 },
  lead: {
    borderRadius: 18,
    padding: 16,
    gap: 14,
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  kicker: { fontSize: 11, fontWeight: '800', letterSpacing: 1.1 },
  whenRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: -6 },
  whenDay: { flexShrink: 1, fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  timePill: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10 },
  timeText: { fontSize: 14, fontWeight: '800', fontVariant: ['tabular-nums'] },
  rule: { height: StyleSheet.hairlineWidth },
  // Each LABEL-wide label centred under its DOT-wide dot: (84 - 28) / 2 = 28 out on each end.
  stepper: { paddingHorizontal: 22, paddingTop: 4 },
  track: { flexDirection: 'row', alignItems: 'center' },
  trackStep: { flexDirection: 'row', alignItems: 'center' },
  link: { flex: 1, height: 3, marginHorizontal: 6, borderRadius: 2, overflow: 'hidden' },
  linkDash: { height: 0, borderTopWidth: 2, borderStyle: 'dashed' },
  fromLeft: { transformOrigin: 'left' },
  labels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, marginHorizontal: -(LABEL - DOT) / 2 },
  stepLabel: { width: LABEL, textAlign: 'center', fontSize: 12.5, fontWeight: '700' },
  dot: { width: DOT, height: DOT, borderRadius: DOT / 2, alignItems: 'center', justifyContent: 'center' },
  dotText: { fontSize: 13, fontWeight: '800' },
  pulse: { position: 'absolute' },
  addrTitle: { fontSize: 15, fontWeight: '700' },
  addrLine: { fontSize: 13, lineHeight: 18, marginTop: 3 },
  foot: { fontSize: 12.5, textAlign: 'center', marginTop: 4, paddingHorizontal: 20 },
});
