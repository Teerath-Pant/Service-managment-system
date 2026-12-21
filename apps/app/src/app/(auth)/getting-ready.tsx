import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  ZoomIn,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Check } from 'lucide-react-native';

import { LogoMark } from '@/components/shared/ui/logo';
import { brand, common } from '@/constants/colors';
import { useSessionUser } from '@/lib/shared/auth-client';

const STEPS = ['Creating your account', 'Setting up your profile', 'Preparing your home screen'];
const STEP_MS = 1100;
const DISC = 104;
const SHINE_W = 90;

/** Shown once, right after sign up: three steps tick off, then the home page opens. */
export default function GettingReadyScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useSessionUser();
  const firstName = user?.name?.trim().split(/\s+/)[0];
  const [done, setDone] = useState(0);

  // One step after another; a short pause on the last tick, then home.
  useEffect(() => {
    const finished = done === STEPS.length;
    const id = setTimeout(
      () => {
        if (finished) return router.replace('/home');
        setDone(done + 1);
        void Haptics.selectionAsync().catch(() => {});
      },
      finished ? 600 : STEP_MS,
    );
    return () => clearTimeout(id);
  }, [done]);

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom + 24 }]}>
      <StatusBar style="light" />
      <LinearGradient colors={[brand.blue, brand.blueDeep]} style={StyleSheet.absoluteFill} />

      <View style={styles.center}>
        <View style={styles.hero}>
          {[0, 1, 2].map((i) => (
            <Ring key={i} delay={i * 600} />
          ))}
          <Animated.View entering={ZoomIn.springify().damping(12)} style={styles.disc}>
            {/* The brand mark in blue: the disc is white in both themes. */}
            <LogoMark size={60} white={false} />
          </Animated.View>
        </View>

        <Animated.Text entering={FadeInDown.duration(420)} role="heading" style={styles.title}>
          We&apos;re getting things ready{firstName ? `, ${firstName}` : ''}
        </Animated.Text>
        <Animated.Text entering={FadeInDown.delay(80).duration(420)} style={styles.sub}>
          This only takes a moment.
        </Animated.Text>

        <View style={styles.steps}>
          {STEPS.map((label, i) => (
            <Animated.View key={label} entering={FadeInDown.delay(160 + i * 90).duration(380)} style={[styles.step, i > done && styles.waiting]}>
              <View style={[styles.mark, i < done && styles.markDone]}>
                {i < done ? (
                  <Animated.View entering={ZoomIn.springify().damping(11)}>
                    <Check size={15} color={common.white} strokeWidth={3.2} />
                  </Animated.View>
                ) : i === done ? (
                  <ActivityIndicator size="small" color={common.white} />
                ) : null}
              </View>
              <Text style={styles.stepLabel}>{label}</Text>
            </Animated.View>
          ))}
        </View>
      </View>

      <ProgressBar />
    </View>
  );
}

/** Fills over the time the steps take, with a band of light running along it. */
function ProgressBar() {
  const { width } = useWindowDimensions();
  const reduced = useReducedMotion();
  const fill = useSharedValue(0);
  const sweep = useSharedValue(0);
  useEffect(() => {
    fill.set(withTiming(1, { duration: STEP_MS * STEPS.length, easing: Easing.inOut(Easing.quad) }));
    if (!reduced) sweep.set(withRepeat(withTiming(1, { duration: 900, easing: Easing.linear }), -1));
  }, [reduced, fill, sweep]);
  const bar = useAnimatedStyle(() => ({ width: `${fill.get() * 100}%` }));
  const shine = useAnimatedStyle(() => ({ opacity: sweep.get() === 0 ? 0 : 1, transform: [{ translateX: -SHINE_W + (width + SHINE_W) * sweep.get() }] }));
  return (
    <View style={styles.track}>
      <Animated.View style={[styles.fill, bar]}>
        <Animated.View style={[styles.shine, shine]}>
          <LinearGradient colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.75)', 'rgba(255,255,255,0)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

/** A circle that grows out of the disc and fades, again and again. Hidden with reduced motion. */
function Ring({ delay }: { delay: number }) {
  const reduced = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    if (!reduced) p.set(withDelay(delay, withRepeat(withTiming(1, { duration: 1800, easing: Easing.out(Easing.quad) }), -1)));
  }, [reduced, delay, p]);
  const style = useAnimatedStyle(() => ({ opacity: p.get() === 0 ? 0 : 0.35 * (1 - p.get()), transform: [{ scale: 1 + 1.2 * p.get() }] }));
  return <Animated.View style={[styles.ring, style]} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 28 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hero: { width: DISC * 2.2, height: DISC * 2.2, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  ring: { position: 'absolute', width: DISC, height: DISC, borderRadius: DISC / 2, backgroundColor: common.white },
  disc: { width: DISC, height: DISC, borderRadius: DISC / 2, backgroundColor: common.white, alignItems: 'center', justifyContent: 'center' },
  title: { color: common.white, fontSize: 25, lineHeight: 31, fontWeight: '800', letterSpacing: -0.6, textAlign: 'center' },
  sub: { color: common.onHeadMuted, fontSize: 14.5, fontWeight: '600', marginTop: 8 },
  steps: { alignSelf: 'stretch', gap: 10, marginTop: 32 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, backgroundColor: common.onHeadFill },
  waiting: { opacity: 0.5 },
  mark: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.35)' },
  markDone: { backgroundColor: brand.orange, borderColor: brand.orange },
  stepLabel: { color: common.white, fontSize: 14.5, fontWeight: '700' },
  track: { height: 8, borderRadius: 4, backgroundColor: common.onHeadFill, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4, backgroundColor: brand.orange, overflow: 'hidden' },
  shine: { position: 'absolute', top: 0, bottom: 0, left: 0, width: SHINE_W },
});
