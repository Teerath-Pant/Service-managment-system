import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  LinearTransition,
  ZoomIn,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Check, ChevronRight, Crown, ShieldCheck, TicketPercent, X } from 'lucide-react-native';

import { BottomSheet } from '@/components/shared/ui/bottom-sheet';
import { Button } from '@/components/shared/ui/button';
import { brand, common, promos } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';
import { money } from '@/lib/shared/format';

type Props = {
  code: string | null;
  discount: number;
  /** The server is checking the code. */
  checking: boolean;
  /** Why the code doesn't apply, e.g. a minimum order. */
  problem: string | null;
  onApply: (code: string) => void;
  onRemove: () => void;
};

const MOVE = LinearTransition.duration(240);
const NOTCH = 18;
const TILE = 44;
const SPARKS = 8;
/** Where each shooting star starts on the sheet, and when (ms). */
const SHOOTING = [
  { top: 8, right: 24, delay: 200, pause: 1900 },
  { top: 70, right: -30, delay: 1100, pause: 2600 },
  { top: -10, right: 170, delay: 2000, pause: 2200 },
  { top: 190, right: 40, delay: 2700, pause: 3000 },
  { top: 130, right: 230, delay: 1600, pause: 3400 },
];

/**
 * The coupon, drawn as a ticket (side cut-outs, a dashed tear line): "Apply a coupon" with a sheen that sweeps
 * across now and then; tapping it opens a sheet with the code field; the server checks the code; an applied code turns the ticket
 * green with a small burst and a success haptic, a refused one shakes it red with the server's reason.
 */
export function PromoRow({ code, discount, checking, problem, onApply, onRemove }: Props) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const ok = !!code && !checking && !problem;

  let card: ReactNode;
  if (code) {
    const tone = checking ? 'wait' : ok ? 'good' : 'bad';
    const tint = tone === 'good' ? theme.goodSoft : tone === 'bad' ? theme.dangerSoft : theme.field;
    const ink = tone === 'good' ? theme.good : tone === 'bad' ? theme.danger : theme.muted;
    card = (
      <Ticket key={`${code}:${tone}`} tint={tint} shake={tone === 'bad'}>
        <View style={styles.tileWrap}>
          {tone === 'good' ? <Burst color={theme.good} /> : null}
          <Animated.View entering={ZoomIn.springify().damping(12)} style={[styles.tile, { backgroundColor: tone === 'wait' ? theme.bg : ink }]}>
            {tone === 'wait' ? (
              <ActivityIndicator size="small" color={theme.muted} />
            ) : tone === 'good' ? (
              <Check size={22} color={common.white} strokeWidth={3} />
            ) : (
              <TicketPercent size={21} color={common.white} strokeWidth={2.2} />
            )}
          </Animated.View>
        </View>
        <Tear color={ink} />
        <View style={styles.body}>
          <Text numberOfLines={1} style={[styles.title, { color: theme.fg }]}>
            {tone === 'good' ? `‘${code}’ applied` : code}
          </Text>
          <Text numberOfLines={2} style={[styles.note, { color: tone === 'wait' ? theme.muted : ink }]}>
            {tone === 'wait' ? 'Checking the code…' : tone === 'good' ? `You save ${money(discount)} on this booking` : problem}
          </Text>
        </View>
        <Pressable role="button" aria-label={`Remove code ${code}`} hitSlop={10} onPress={onRemove} style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}>
          <Text style={[styles.action, { color: tone === 'good' ? theme.danger : theme.fg }]}>Remove</Text>
        </Pressable>
      </Ticket>
    );
  } else {
    card = (
      <Pressable role="button" aria-label="Apply a coupon" onPress={() => setOpen(true)} style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.98 : 1 }] })}>
        <Ticket key="idle" tint={theme.brandSoft} sheen>
          <Wiggle>
            <View style={[styles.tile, { backgroundColor: theme.brand }]}>
              <TicketPercent size={21} color={common.white} strokeWidth={2.2} />
            </View>
          </Wiggle>
          <Tear color={theme.brand} />
          <View style={styles.body}>
            <Text style={[styles.title, { color: theme.fg }]}>Apply a coupon</Text>
            <Text style={[styles.note, { color: theme.muted }]}>Save more on this booking</Text>
          </View>
          <View style={styles.cta}>
            <Text style={[styles.action, { color: theme.brandInk }]}>Apply</Text>
            <ChevronRight size={16} color={theme.brandInk} strokeWidth={2.6} />
          </View>
        </Ticket>
      </Pressable>
    );
  }

  // The sheet stays outside the branches, so its close animation still runs after a code is applied.
  return (
    <>
      {card}
      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        title="Apply a coupon"
        color={theme.live}
        decor={SHOOTING.map((star) => (
          <ShootingStar key={star.delay} {...star} />
        ))}
      >
        <CouponForm
          onSubmit={(value) => {
            onApply(value);
            setOpen(false);
          }}
        />
      </BottomSheet>
    </>
  );
}

/** The sheet's content. It mounts with the sheet, so the field starts empty each time. */
function CouponForm({ onSubmit }: { onSubmit: (code: string) => void }) {
  const theme = useTheme();
  const [input, setInput] = useState('');
  const field = useRef<ComponentRef<typeof TextInput>>(null);
  const ready = !!input;

  // `autoFocus` inside a Modal often leaves the keyboard closed on Android; focus once the sheet is up.
  useEffect(() => {
    const id = setTimeout(() => field.current?.focus(), 350);
    return () => clearTimeout(id);
  }, []);

  const submit = () => {
    if (ready) onSubmit(input);
  };

  return (
    // Scrolls when the keyboard leaves too little room.
    <ScrollView style={styles.scroll} contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} bounces={false}>
      <View style={styles.heroHead}>
        <HeroBadge />
        <View style={styles.body}>
          <Text style={styles.heroTitle}>Unlock your saving</Text>
          <Text style={styles.heroNote}>Type your code below</Text>
        </View>
      </View>
      <View style={styles.tearLine} />
      <View style={[styles.field, { backgroundColor: theme.surface, borderColor: ready ? theme.brand : 'transparent' }]}>
        <TicketPercent size={20} color={ready ? theme.brand : theme.faint} strokeWidth={2.2} />
        <TextInput
          ref={field}
          value={input}
          onChangeText={(t) => setInput(t.replace(/\s/g, '').toUpperCase())}
          placeholder="ENTER CODE"
          placeholderTextColor={theme.faint}
          selectionColor={`${theme.primary}55`}
          cursorColor={theme.primary}
          selectionHandleColor={theme.primary}
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={24}
          returnKeyType="done"
          onSubmitEditing={submit}
          aria-label="Coupon code"
          style={[styles.input, { color: theme.fg }, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
        />
        {ready ? (
          <Animated.View entering={ZoomIn.duration(160)}>
            <Pressable role="button" aria-label="Clear code" hitSlop={10} onPress={() => setInput('')} style={[styles.clear, { backgroundColor: theme.field }]}>
              <X size={14} color={theme.muted} strokeWidth={3} />
            </Pressable>
          </Animated.View>
        ) : null}
      </View>
      <Button label="Apply coupon" onPress={submit} disabled={!ready} fill={brand.orange} />
      <View style={styles.hint}>
        <ShieldCheck size={15} color={common.onHeadMuted} strokeWidth={2.4} />
        <Text style={styles.hintText}>The saving shows in your bill before you pay</Text>
      </View>
    </ScrollView>
  );
}

/** The sheet's tilted ticket badge: it floats gently. */
function HeroBadge() {
  const reduced = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    if (!reduced) p.set(withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [reduced, p]);
  const float = useAnimatedStyle(() => ({ transform: [{ translateY: 3 - 6 * p.get() }, { rotate: `${-10 + 4 * p.get()}deg` }] }));
  return (
    <Animated.View style={float}>
      {/* Gold, so it reads as a reward against the blue sheet. */}
      <LinearGradient colors={promos.summer.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.badge}>
        <Crown size={30} color={common.white} fill={common.white} strokeWidth={2} />
      </LinearGradient>
    </Animated.View>
  );
}

/** A streak that falls down and to the left, fades out, waits, then falls again. Hidden with reduced motion. */
function ShootingStar({ top, right, delay, pause }: (typeof SHOOTING)[number]) {
  const reduced = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    const fall = withTiming(1, { duration: 1100, easing: Easing.in(Easing.quad) });
    p.set(withDelay(delay, withRepeat(withSequence(fall, withDelay(pause, withTiming(0, { duration: 0 }))), -1)));
  }, [reduced, delay, pause, p]);
  // Opacity is 0 at both ends, so the jump back to the start is never seen.
  const style = useAnimatedStyle(() => ({ opacity: Math.sin(Math.PI * p.get()), transform: [{ translateX: 200 * p.get() }] }));
  return (
    // Rotated, so moving along x goes down and to the left.
    <View style={[styles.shootingPath, { top, right }]}>
      <Animated.View style={[styles.shooting, style]}>
        <LinearGradient colors={['rgba(255,255,255,0)', common.white]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.shootingTail} />
        <View style={styles.shootingHead} />
      </Animated.View>
    </View>
  );
}

/** The ticket: tinted card, half-circle cut-outs on both sides, optional sheen and shake. */
function Ticket({ tint, sheen, shake, children }: { tint: string; sheen?: boolean; shake?: boolean; children: ReactNode }) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const x = useSharedValue(0);
  const width = useSharedValue(0);
  const sweep = useSharedValue(0);

  useEffect(() => {
    if (reduced) return;
    if (shake) {
      x.set(withSequence(...[-8, 8, -6, 6, -3, 0].map((v) => withTiming(v, { duration: 55 }))));
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    }
    if (sheen) sweep.set(withRepeat(withSequence(withDelay(2400, withTiming(1, { duration: 950, easing: Easing.inOut(Easing.cubic) })), withTiming(0, { duration: 0 })), -1));
  }, [reduced, shake, sheen, x, sweep]);

  const card = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  const shine = useAnimatedStyle(() => ({ transform: [{ translateX: -90 + (width.get() + 180) * sweep.get() }, { skewX: '-20deg' }] }));

  return (
    <Animated.View
      entering={FadeIn.duration(220)}
      layout={MOVE}
      onLayout={(e) => width.set(e.nativeEvent.layout.width)}
      style={[styles.ticket, { backgroundColor: tint }, card]}
    >
      {children}
      {sheen ? <Animated.View pointerEvents="none" style={[styles.sheen, { backgroundColor: theme.isDark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.55)' }, shine]} /> : null}
      {/* Cut-outs in the cart page's grey, half outside the card (clipped), like a torn-off ticket. */}
      <View pointerEvents="none" style={[styles.notch, styles.notchLeft, { backgroundColor: theme.canvas }]} />
      <View pointerEvents="none" style={[styles.notch, styles.notchRight, { backgroundColor: theme.canvas }]} />
    </Animated.View>
  );
}

/** Dashed tear line between the icon and the text. */
function Tear({ color }: { color: string }) {
  return <View style={[styles.tear, { borderColor: color }]} />;
}

/** A small tilt back and forth now and then, to catch the eye. */
function Wiggle({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const r = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    const step = (deg: number) => withTiming(deg, { duration: 90 });
    r.set(withRepeat(withSequence(withDelay(2600, step(-10)), step(10), step(-6), step(6), step(0)), -1));
  }, [reduced, r]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${r.get()}deg` }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

/** Dots that fly out of the tick once, with a success haptic. */
function Burst({ color }: { color: string }) {
  const reduced = useReducedMotion();
  const p = useSharedValue(0);
  const fired = useRef(false);
  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (!reduced) p.set(withDelay(120, withTiming(1, { duration: 620, easing: Easing.out(Easing.cubic) })));
  }, [reduced, p]);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({ length: SPARKS }, (_, i) => (
        <Spark key={i} angle={(i / SPARKS) * Math.PI * 2} p={p} color={i % 2 ? color : common.star} />
      ))}
    </View>
  );
}

function Spark({ angle, p, color }: { angle: number; p: SharedValue<number>; color: string }) {
  const style = useAnimatedStyle(() => {
    const d = 12 + 22 * p.get();
    return {
      opacity: p.get() === 0 ? 0 : 1 - p.get(),
      transform: [{ translateX: Math.cos(angle) * d }, { translateY: Math.sin(angle) * d }, { scale: 1 - 0.5 * p.get() }],
    };
  });
  return <Animated.View style={[styles.spark, { backgroundColor: color }, style]} />;
}

const styles = StyleSheet.create({
  ticket: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 72,
    paddingLeft: 18,
    paddingRight: 18,
    paddingVertical: 12,
    borderRadius: 16,
    overflow: 'hidden',
  },
  tileWrap: { width: TILE, height: TILE, alignItems: 'center', justifyContent: 'center' },
  tile: { width: TILE, height: TILE, borderRadius: TILE / 2, alignItems: 'center', justifyContent: 'center' },
  tear: { alignSelf: 'stretch', marginVertical: -4, borderLeftWidth: 1.5, borderStyle: 'dashed', opacity: 0.45 },
  body: { flex: 1 },
  title: { fontSize: 15, fontWeight: '800', letterSpacing: -0.2 },
  note: { fontSize: 12.5, fontWeight: '600', marginTop: 3 },
  cta: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  action: { fontSize: 13.5, fontWeight: '800' },
  scroll: { flexGrow: 0, flexShrink: 1 },
  form: { gap: 14 },
  shootingPath: { position: 'absolute', transform: [{ rotate: '150deg' }] },
  shooting: { flexDirection: 'row', alignItems: 'center' },
  shootingTail: { width: 56, height: 1.5, borderRadius: 1 },
  shootingHead: { width: 4, height: 4, borderRadius: 2, marginLeft: -2, backgroundColor: common.white },
  heroHead: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 4, paddingTop: 4 },
  badge: { width: 60, height: 60, borderRadius: 18, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.55)', alignItems: 'center', justifyContent: 'center' },
  heroTitle: { color: common.white, fontSize: 19, fontWeight: '800', letterSpacing: -0.4 },
  heroNote: { color: common.onHeadMuted, fontSize: 13, fontWeight: '600', marginTop: 3 },
  tearLine: { marginHorizontal: 4, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.4)' },
  field: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 56, borderRadius: 16, borderWidth: 2, paddingHorizontal: 14 },
  input: { flex: 1, height: 50, fontSize: 18, fontWeight: '800', letterSpacing: 2, paddingVertical: 0 },
  clear: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  hint: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  hintText: { color: common.onHeadMuted, fontSize: 12.5, fontWeight: '600' },
  sheen: { position: 'absolute', top: -10, bottom: -10, left: 0, width: 46 },
  notch: { position: 'absolute', top: '50%', width: NOTCH, height: NOTCH, marginTop: -NOTCH / 2, borderRadius: NOTCH / 2 },
  notchLeft: { left: -NOTCH / 2 },
  notchRight: { right: -NOTCH / 2 },
  spark: { position: 'absolute', left: TILE / 2 - 3, top: TILE / 2 - 3, width: 6, height: 6, borderRadius: 3 },
});
