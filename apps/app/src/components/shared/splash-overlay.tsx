import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { LinearGradient as Gradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import * as SecureStore from 'expo-secure-store';
import * as SplashScreen from 'expo-splash-screen';

import { APP_NAME, SPLASH_SEEN_KEY } from '@/constants/app';
import { brand } from '@/constants/colors';
import { ROOF, SMILE } from '@/components/shared/ui/logo';
import { useSessionUser } from '@/lib/shared/auth-client';

// Matches `imageWidth` of the expo-splash-screen plugin in app.json, so the hand-off is seamless.
const MARK = 96;
const HERO = 128;
// Path lengths in the 100-unit logo box (a touch long is fine), for the draw-on.
const ROOF_LEN = 74;
const SMILE_LEN = 40;
const EXIT = 480;
// The splash stays at least this long (full intro / repeat launch), and never longer than MAX_MS even if the session is slow.
const MIN_FULL = 2000;
const MIN_SHORT = 900;
const MAX_MS = 3000;

const INK = '#FAF6F3';
// Warm glow the background fades into at the bottom, like Disney+'s navy-to-blue.
const GLOW_BOTTOM = '#3A2216';
const IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
const OUT = Easing.bezier(0.16, 1, 0.3, 1);

const AnimatedPath = Animated.createAnimatedComponent(Path);
const tick = () => void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

/**
 * Minimal brand splash, like Netflix or Disney+: the logo and name on a dark background, nothing else.
 * It starts on the native splash colour (app.json), so the hand-off is seamless; a soft warm gradient rises from the
 * bottom, the roof and smile draw themselves (a light haptic as the smile lands), the name fades up, then it fades out.
 * Later launches play about twice as fast. It leaves once the login session has loaded, capped at 3s. Reduce Motion gets a plain fade.
 */
export function SplashOverlay() {
  const reduced = useReducedMotion();
  const { isPending } = useSessionUser();
  const [visible, setVisible] = useState(true);
  const [named, setNamed] = useState(false);
  const [minDone, setMinDone] = useState(false);
  const [maxDone, setMaxDone] = useState(false);
  const started = useRef(false);
  const leaving = useRef(false);
  // Read once: whether this phone has seen the full intro.
  const [seen] = useState(() => !!SecureStore.getItem(SPLASH_SEEN_KEY));
  const k = seen ? 0.5 : 1;

  const native = useSharedValue(0);
  const glow = useSharedValue(0);
  const roof = useSharedValue(0);
  const smile = useSharedValue(0);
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
      setTimeout(() => setMinDone(true), 300);
      return;
    }
    const at = (ms: number) => ms * k;
    const run = (ms: number) => ({ duration: ms * k, easing: IN_OUT });

    native.set(withTiming(1, { duration: at(320), easing: OUT }));
    glow.set(withTiming(1, { duration: at(1400), easing: OUT }));
    roof.set(withDelay(at(240), withTiming(1, run(600))));
    smile.set(
      withDelay(
        at(560),
        withTiming(1, run(540), (finished) => {
          'worklet';
          if (finished) scheduleOnRN(tick);
        }),
      ),
    );
    setTimeout(() => setNamed(true), at(800));
    setTimeout(() => setMinDone(true), seen ? MIN_SHORT : MIN_FULL);
    if (!seen) SecureStore.setItem(SPLASH_SEEN_KEY, '1');
  };

  // The native logo's strokes fade as the hero mark takes over.
  const nativeMark = useAnimatedStyle(() => ({ opacity: 1 - native.get(), transform: [{ scale: 1 + 0.15 * native.get() }] }));
  const gradient = useAnimatedStyle(() => ({ opacity: glow.get() }));
  const roofProps = useAnimatedProps(() => ({ strokeDashoffset: ROOF_LEN * (1 - roof.get()) }));
  const smileProps = useAnimatedProps(() => ({ strokeDashoffset: SMILE_LEN * (1 - smile.get()) }));
  const scene = useAnimatedStyle(() => ({ transform: [{ scale: 1 + 0.04 * exit.get() }] }));
  const layer = useAnimatedStyle(() => ({ opacity: 1 - exit.get() }));

  if (!visible) return null;

  return (
    <Animated.View
      pointerEvents="none"
      onLayout={() => void SplashScreen.hideAsync().finally(start)}
      style={[styles.layer, { backgroundColor: brand.tile }, layer]}
    >
      {/* Dark scene in both themes; light status bar icons read on it. */}
      <StatusBar style="light" />

      <Animated.View style={[StyleSheet.absoluteFill, gradient]}>
        <Gradient colors={[brand.tile, brand.tile, GLOW_BOTTOM]} locations={[0, 0.45, 1]} style={StyleSheet.absoluteFill} />
      </Animated.View>

      <Animated.View style={[styles.center, scene]}>
        {/* Same strokes the native splash shows, same size and spot. */}
        <Animated.View style={[styles.native, nativeMark]}>
          <Mark size={MARK} />
        </Animated.View>

        {/* Hero mark: roof, then smile, draw themselves. */}
        <View style={styles.hero}>
          <Svg width={HERO} height={HERO} viewBox="0 0 100 100">
            <Defs>
              <LinearGradient id="heroSmile" x1="30" y1="0" x2="70" y2="0" gradientUnits="userSpaceOnUse">
                <Stop offset="0" stopColor={brand.smileFrom} />
                <Stop offset="1" stopColor={brand.smileTo} />
              </LinearGradient>
            </Defs>
            <AnimatedPath
              d={ROOF}
              stroke={brand.roof}
              strokeWidth={8.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              strokeDasharray={ROOF_LEN}
              animatedProps={roofProps}
            />
            <AnimatedPath d={SMILE} stroke="url(#heroSmile)" strokeWidth={8.5} strokeLinecap="round" fill="none" strokeDasharray={SMILE_LEN} animatedProps={smileProps} />
          </Svg>
        </View>

        <View style={styles.words}>
          {named ? (
            <Animated.Text entering={FadeInDown.duration(560 * k).easing(OUT)} style={styles.name}>
              {APP_NAME}
            </Animated.Text>
          ) : null}
        </View>
      </Animated.View>
    </Animated.View>
  );
}

/** Static logo strokes, as drawn in the native splash image. */
function Mark({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="markSmile" x1="30" y1="0" x2="70" y2="0" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={brand.smileFrom} />
          <Stop offset="1" stopColor={brand.smileTo} />
        </LinearGradient>
      </Defs>
      <Path d={ROOF} stroke={brand.roof} strokeWidth={9.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Path d={SMILE} stroke="url(#markSmile)" strokeWidth={9.5} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

const WORDS_W = 320;

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', zIndex: 1000, overflow: 'hidden' },
  center: { width: MARK, height: MARK, alignItems: 'center', justifyContent: 'center' },
  native: { position: 'absolute' },
  // The hero sits a little above centre so the name fits under it, keeping the pair centred.
  hero: { position: 'absolute', top: (MARK - HERO) / 2 - 30 },
  words: { position: 'absolute', top: MARK / 2 + 44, width: WORDS_W, left: (MARK - WORDS_W) / 2, alignItems: 'center' },
  name: { color: INK, fontSize: 32, fontWeight: '800', letterSpacing: -0.8 },
});
