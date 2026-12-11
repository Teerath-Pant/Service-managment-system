import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, ZoomIn, interpolate, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import { Check } from 'lucide-react-native';

import { brand, common } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';

const SIZE = 84;
const BITS = 14;

/** Green tick that springs in, a burst of confetti in the brand colours, and two rings rippling outward. */
export function SuccessMark() {
  const theme = useTheme();
  const colors = [theme.brand, common.route, theme.good, common.star, common.heart, brand.smileFrom];
  return (
    <View style={styles.wrap}>
      <Ripple delay={300} color={theme.good} />
      <Ripple delay={1100} color={theme.good} />
      {Array.from({ length: BITS }, (_, i) => (
        <Bit key={i} index={i} color={colors[i % colors.length]} />
      ))}
      <Animated.View entering={ZoomIn.springify().damping(11).stiffness(180)} style={[styles.circle, { backgroundColor: theme.good }]}>
        <Check size={42} color={theme.onPrimary} strokeWidth={3} />
      </Animated.View>
    </View>
  );
}

function Ripple({ delay, color }: { delay: number; color: string }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withDelay(delay, withRepeat(withTiming(1, { duration: 1600, easing: Easing.out(Easing.cubic) }), -1)));
  }, [delay, t]);
  const style = useAnimatedStyle(() => ({ opacity: 0.35 * (1 - t.value), transform: [{ scale: 1 + t.value * 0.9 }] }));
  return <Animated.View style={[styles.circle, styles.ripple, { borderColor: color }, style]} />;
}

/** One piece of confetti: flies out from behind the tick, drifts down a little and fades. */
function Bit({ index, color }: { index: number; color: string }) {
  const t = useSharedValue(0);
  // Spread evenly around the circle, with fixed per-piece variation so it doesn't look mechanical.
  const angle = (index / BITS) * Math.PI * 2 + (index % 3) * 0.18;
  const reach = 64 + (index % 4) * 9;
  const spin = (index % 2 ? 1 : -1) * (180 + index * 25);
  const round = index % 3 === 0;
  useEffect(() => {
    t.set(withDelay(220, withTiming(1, { duration: 1100, easing: Easing.out(Easing.cubic) })));
  }, [t]);
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(t.get(), [0, 0.08, 0.65, 1], [0, 1, 1, 0]),
    transform: [
      { translateX: Math.cos(angle) * reach * t.get() },
      { translateY: Math.sin(angle) * reach * t.get() + 18 * t.get() * t.get() },
      { rotate: `${spin * t.get()}deg` },
    ],
  }));
  return <Animated.View style={[round ? styles.dot : styles.strip, { backgroundColor: color }, style]} />;
}

const styles = StyleSheet.create({
  wrap: { width: SIZE * 2, height: SIZE * 2, alignItems: 'center', justifyContent: 'center' },
  circle: { width: SIZE, height: SIZE, borderRadius: SIZE / 2, alignItems: 'center', justifyContent: 'center' },
  ripple: { position: 'absolute', borderWidth: 2 },
  dot: { position: 'absolute', width: 7, height: 7, borderRadius: 4 },
  strip: { position: 'absolute', width: 10, height: 4, borderRadius: 2 },
});
