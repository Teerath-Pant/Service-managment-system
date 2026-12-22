import { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Easing, interpolateColor, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import { common } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';

const W = 50;
const THUMB = 26;

/** Switch whose thumb stretches as it leaves and settles as it lands. Display only: the parent row takes the press. */
export function Toggle({ on }: { on: boolean }) {
  const theme = useTheme();
  const p = useSharedValue(on ? 1 : 0);
  const stretch = useSharedValue(0);

  const mounted = useRef(false);

  useEffect(() => {
    // The first paint already shows the right state; a list of switches must not all animate when it opens.
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    p.set(withTiming(on ? 1 : 0, { duration: 240, easing: Easing.out(Easing.cubic) }));
    stretch.set(withSequence(withTiming(1, { duration: 110 }), withTiming(0, { duration: 200, easing: Easing.out(Easing.back(2)) })));
  }, [on, p, stretch]);

  const track = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(p.get(), [0, 1], [theme.track, theme.primary]) }));
  const thumb = useAnimatedStyle(() => {
    const w = THUMB + stretch.get() * 7;
    return { width: w, transform: [{ translateX: p.get() * (W - 4 - w) }] };
  });

  return (
    <Animated.View style={[styles.track, track]}>
      <Animated.View style={[styles.thumb, { backgroundColor: theme.isDark && on ? theme.onPrimary : common.white }, thumb]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  track: { width: W, height: 30, borderRadius: 15, padding: 2 },
  thumb: { height: THUMB, borderRadius: THUMB / 2, shadowColor: common.shadow, shadowOpacity: 0.22, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 2 },
});
