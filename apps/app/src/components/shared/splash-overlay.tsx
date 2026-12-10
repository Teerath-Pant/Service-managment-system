import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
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
const GLOW = 520;
const EXIT = 520;
// The splash stays at least this long (full intro / repeat launch), and never longer than MAX_MS even if the session is slow.
const MIN_FULL = 2350;
const MIN_SHORT = 1000;
const MAX_MS = 3000;

const INK = '#FAF6F3';
const INK_SOFT = 'rgba(250,246,243,0.6)';
const IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
const OUT = Easing.bezier(0.16, 1, 0.3, 1);

const AnimatedPath = Animated.createAnimatedComponent(Path);
const tick = () => void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

/**
 * Brand intro on the logo's dark tile colour, the same colour as the native splash (app.json), so it reads as one scene.
 * The native logo hands over, a warm aurora blooms, the roof and smile draw themselves at hero size (a soft haptic as the
 * smile lands), the name rises in letter by letter with the tagline and a gradient line, then the scene lifts into the app.
 * The first launch plays the full ~2.4s; later launches play it about twice as fast. It leaves only once the login session
 * has loaded (so the first screen opens ready), capped at 3s. Reduce Motion gets a plain fade.
 */
export function SplashOverlay() {
  const reduced = useReducedMotion();
  const { isPending } = useSessionUser();
  const [visible, setVisible] = useState(true);
  const [words, setWords] = useState(false);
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
  const line = useSharedValue(0);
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
    glow.set(withDelay(at(120), withTiming(1, { duration: at(1600), easing: OUT })));
    roof.set(withDelay(at(260), withTiming(1, run(620))));
    smile.set(
      withDelay(
        at(600),
        withTiming(1, run(560), (finished) => {
          'worklet';
          if (finished) scheduleOnRN(tick);
        }),
      ),
    );
    line.set(withDelay(at(1300), withTiming(1, { duration: at(800), easing: OUT })));
    setTimeout(() => setWords(true), at(850));
    setTimeout(() => setMinDone(true), seen ? MIN_SHORT : MIN_FULL);
    if (!seen) SecureStore.setItem(SPLASH_SEEN_KEY, '1');
  };

  // The native logo's strokes lift and fade as the hero mark takes over.
  const nativeMark = useAnimatedStyle(() => ({ opacity: 1 - native.get(), transform: [{ scale: 1 + 0.15 * native.get() }] }));
  const aurora = useAnimatedStyle(() => ({
    opacity: glow.get() * (1 - exit.get()),
    transform: [{ scale: 0.7 + 0.3 * glow.get() }, { rotate: `${-30 + 60 * glow.get()}deg` }],
  }));
  const roofProps = useAnimatedProps(() => ({ strokeDashoffset: ROOF_LEN * (1 - roof.get()) }));
  const smileProps = useAnimatedProps(() => ({ strokeDashoffset: SMILE_LEN * (1 - smile.get()) }));
  const lineStyle = useAnimatedStyle(() => ({ width: 72 * line.get(), opacity: line.get() }));
  // Leaves by lifting and softly zooming, like a scene change.
  const scene = useAnimatedStyle(() => ({
    opacity: 1 - exit.get(),
    transform: [{ translateY: -24 * exit.get() }, { scale: 1 + 0.06 * exit.get() }],
  }));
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

      {/* Aurora in the smile's colours, turning slowly behind everything. */}
      <Animated.View style={[styles.aurora, aurora]}>
        <Svg width={GLOW} height={GLOW}>
          <Defs>
            <RadialGradient id="amber" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={brand.smileFrom} stopOpacity={0.55} />
              <Stop offset="1" stopColor={brand.smileFrom} stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id="coral" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={brand.smileTo} stopOpacity={0.5} />
              <Stop offset="1" stopColor={brand.smileTo} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={GLOW * 0.38} cy={GLOW * 0.4} r={GLOW * 0.34} fill="url(#amber)" />
          <Circle cx={GLOW * 0.64} cy={GLOW * 0.62} r={GLOW * 0.32} fill="url(#coral)" />
        </Svg>
      </Animated.View>

      <Animated.View style={[styles.center, scene]}>
        {/* Same strokes the native splash shows (its tile matches the background), same size and spot. */}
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
          {words ? (
            <>
              <View style={styles.name} aria-label={APP_NAME}>
                {[...APP_NAME].map((ch, i) => (
                  <Animated.Text key={i} entering={FadeInDown.delay(i * 38 * k).duration(520 * k).easing(OUT)} style={styles.letter}>
                    {ch}
                  </Animated.Text>
                ))}
              </View>
              <Animated.Text entering={FadeIn.delay(380 * k).duration(600 * k)} style={styles.tagline}>
                Trusted home services, at your door
              </Animated.Text>
            </>
          ) : null}
          <Animated.View style={[styles.line, lineStyle]}>
            <Gradient colors={[brand.smileFrom, brand.smileTo]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
          </Animated.View>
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
  aurora: { position: 'absolute', width: GLOW, height: GLOW, marginTop: -60 },
  center: { width: MARK, height: MARK, alignItems: 'center', justifyContent: 'center' },
  native: { position: 'absolute' },
  // The hero sits a little above centre so the words fit under it.
  hero: { position: 'absolute', top: (MARK - HERO) / 2 - 56 },
  words: { position: 'absolute', top: MARK / 2 + 34, width: WORDS_W, left: (MARK - WORDS_W) / 2, alignItems: 'center' },
  name: { flexDirection: 'row' },
  letter: { color: INK, fontSize: 34, fontWeight: '800', letterSpacing: -1 },
  tagline: { color: INK_SOFT, fontSize: 14.5, fontWeight: '500', marginTop: 8, letterSpacing: 0.1 },
  line: { height: 3, borderRadius: 2, marginTop: 22, overflow: 'hidden' },
});
