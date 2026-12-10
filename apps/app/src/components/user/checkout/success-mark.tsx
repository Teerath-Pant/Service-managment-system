import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, ZoomIn, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import { Check } from 'lucide-react-native';

import { useTheme } from '@/lib/shared/use-theme';

const SIZE = 84;

/** Green tick that springs in, with two rings rippling outward. */
export function SuccessMark() {
  const theme = useTheme();
  return (
    <View style={styles.wrap}>
      <Ripple delay={300} color={theme.good} />
      <Ripple delay={1100} color={theme.good} />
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

const styles = StyleSheet.create({
  wrap: { width: SIZE * 2, height: SIZE * 2, alignItems: 'center', justifyContent: 'center' },
  circle: { width: SIZE, height: SIZE, borderRadius: SIZE / 2, alignItems: 'center', justifyContent: 'center' },
  ripple: { position: 'absolute', borderWidth: 2 },
});
