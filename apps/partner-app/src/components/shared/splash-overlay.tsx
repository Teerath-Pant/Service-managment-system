import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import * as SecureStore from 'expo-secure-store';
import * as SplashScreen from 'expo-splash-screen';

import { SPLASH_SEEN_KEY, TAGLINE } from '@/constants/app';
import { brand } from '@/constants/colors';
import { Logo, LogoMark } from '@/components/shared/ui/logo';
import { useSessionUser } from '@/lib/shared/auth-client';

// The native splash (app.json: imageWidth 96 on a 1024 image whose mark fills 900 px) draws the mark this tall,
// so the overlay's first frame matches it exactly.
const MARK_H = 96 * (900 / 1024);
const WORD_H = 64;
const EXIT = 420;
// The splash stays at least this long (full intro / repeat launch), and never longer than MAX_MS even if the session is slow.
const MIN_FULL = 1900;
const MIN_SHORT = 900;
const MAX_MS = 3000;

const IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
const OUT = Easing.bezier(0.16, 1, 0.3, 1);

const tick = () => void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

/**
 * Brand splash on the OdyNow blue. It starts on the native splash (same colour, same mark, same spot), so the
 * hand-off is seamless: the mark gives a small pop (a light haptic), then hands over to the full "odynow" wordmark,
 * and the tagline rises under it. Later launches play about twice as fast. It leaves once the login session has
 * loaded, capped at 3s. Reduce Motion gets a plain fade.
 */
export function SplashOverlay() {
  const reduced = useReducedMotion();
  const { isPending } = useSessionUser();
  const [visible, setVisible] = useState(true);
  const [tagged, setTagged] = useState(false);
  const [minDone, setMinDone] = useState(false);
  const [maxDone, setMaxDone] = useState(false);
  const started = useRef(false);
  const leaving = useRef(false);
  // Read once: whether this phone has seen the full intro.
  const [seen] = useState(() => !!SecureStore.getItem(SPLASH_SEEN_KEY));
  const k = seen ? 0.5 : 1;

  const glow = useSharedValue(0);
  const pop = useSharedValue(1);
  const swap = useSharedValue(0);
  const exit = useSharedValue(0);

  const done = () => setVisible(false);

  // Leave when the intro has had its time and the session is known, or at the cap.
  useEffect(() => {
    if (leaving.current || !((minDone && !isPending) || maxDone)) return;
    leaving.current = true;
    exit.set(
      withTiming(1, { duration: EXIT, easing: Easing.in(Easing.cubic) }, (finished) => {
        'worklet';
        if (finished) scheduleOnRN(done);
      }),
    );
  }, [minDone, maxDone, isPending, exit]);

  const start = () => {
    // onLayout can fire again (rotation); play once.
    if (started.current) return;
    started.current = true;
    setTimeout(() => setMaxDone(true), MAX_MS);
    if (reduced) {
      swap.set(1);
      setTagged(true);
      setTimeout(() => setMinDone(true), 300);
      return;
    }
    const at = (ms: number) => ms * k;

    glow.set(withTiming(1, { duration: at(1200), easing: OUT }));
    pop.set(
      withDelay(
        at(120),
        withSequence(
          withTiming(1.12, { duration: at(260), easing: OUT }, (finished) => {
            'worklet';
            if (finished) scheduleOnRN(tick);
          }),
          withTiming(1, { duration: at(220), easing: IN_OUT }),
        ),
      ),
    );
    swap.set(withDelay(at(620), withTiming(1, { duration: at(520), easing: IN_OUT })));
    setTimeout(() => setTagged(true), at(950));
    setTimeout(() => setMinDone(true), seen ? MIN_SHORT : MIN_FULL);
    if (!seen) SecureStore.setItem(SPLASH_SEEN_KEY, '1');
  };

  // The lone mark shrinks away as the wordmark (which holds the same "d") grows in.
  const markStyle = useAnimatedStyle(() => ({
    opacity: 1 - swap.get(),
    transform: [{ scale: pop.get() * (1 - 0.25 * swap.get()) }],
  }));
  const wordStyle = useAnimatedStyle(() => ({
    opacity: swap.get(),
    transform: [{ scale: 0.92 + 0.08 * swap.get() }],
  }));
  const gradient = useAnimatedStyle(() => ({ opacity: glow.get() }));
  const scene = useAnimatedStyle(() => ({ transform: [{ scale: 1 + 0.04 * exit.get() }] }));
  const layer = useAnimatedStyle(() => ({ opacity: 1 - exit.get() }));

  if (!visible) return null;

  return (
    <Animated.View
      pointerEvents="none"
      onLayout={() => void SplashScreen.hideAsync().finally(start)}
      style={[styles.layer, { backgroundColor: brand.blue }, layer]}
    >
      {/* Blue scene in both themes; light status bar icons read on it. */}
      <StatusBar style="light" />

      <Animated.View style={[StyleSheet.absoluteFill, gradient]}>
        <LinearGradient colors={[brand.blue, brand.blue, brand.blueDeep]} locations={[0, 0.5, 1]} style={StyleSheet.absoluteFill} />
      </Animated.View>

      <Animated.View style={[styles.center, scene]}>
        {/* Same mark the native splash shows, same size and spot. */}
        <Animated.View style={[styles.stack, markStyle]}>
          <LogoMark size={MARK_H} white />
        </Animated.View>

        <Animated.View style={[styles.stack, wordStyle]}>
          <Logo height={WORD_H} white />
        </Animated.View>

        {/* This is the partner app: said once under the name, as a quiet wide-set line. */}
        <Animated.View style={[styles.partner, wordStyle]}>
          <Text style={styles.partnerText}>PARTNER</Text>
        </Animated.View>

        <View style={styles.tagline}>
          {tagged ? (
            <Animated.View entering={FadeInDown.duration(520 * k).easing(OUT)}>
              <Text style={styles.tagText}>
                {TAGLINE[0]}
                <Text style={{ color: brand.orange }}>{TAGLINE[1]}</Text>
              </Text>
            </Animated.View>
          ) : null}
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const TAG_W = 320;

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', zIndex: 1000, overflow: 'hidden' },
  center: { width: TAG_W, height: WORD_H, alignItems: 'center', justifyContent: 'center' },
  stack: { position: 'absolute' },
  partner: { position: 'absolute', top: WORD_H + 18, alignItems: 'center' },
  // Wide letter-spacing adds space after the last letter too; the matching left padding keeps the word centred.
  partnerText: { color: '#FFFFFF', fontSize: 19, fontWeight: '300', letterSpacing: 9, paddingLeft: 9 },
  tagline: { position: 'absolute', top: WORD_H + 76, width: TAG_W, alignItems: 'center' },
  tagText: { color: 'rgba(255,255,255,0.82)', fontSize: 15, fontWeight: '700', letterSpacing: -0.1 },
});
