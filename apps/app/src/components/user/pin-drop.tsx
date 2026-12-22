import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import { MapPin } from 'lucide-react-native';

import { useTheme } from '@/lib/shared/use-theme';

/** A map pin that hops over its spot, with rings spreading on the ground. Still with reduced motion. */
export function PinDrop() {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const hop = useSharedValue(0);
  useEffect(() => {
    if (!reduced) hop.set(withRepeat(withTiming(1, { duration: 700, easing: Easing.out(Easing.quad) }), -1, true));
  }, [reduced, hop]);
  const pin = useAnimatedStyle(() => ({ transform: [{ translateY: -18 * hop.get() }] }));
  // The shadow shrinks as the pin rises.
  const shadow = useAnimatedStyle(() => ({ opacity: 0.22 - 0.12 * hop.get(), transform: [{ scaleX: 1 - 0.45 * hop.get() }] }));
  return (
    <View style={styles.scene} accessible={false}>
      <Ripple delay={0} />
      <Ripple delay={900} />
      <Animated.View style={[styles.shadow, { backgroundColor: theme.fg }, shadow]} />
      <Animated.View style={pin}>
        <MapPin size={72} color={theme.brand} fill={theme.brandSoft} strokeWidth={1.8} />
      </Animated.View>
    </View>
  );
}

function Ripple({ delay }: { delay: number }) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    if (!reduced) p.set(withDelay(delay, withRepeat(withTiming(1, { duration: 1800, easing: Easing.out(Easing.quad) }), -1)));
  }, [reduced, delay, p]);
  const style = useAnimatedStyle(() => ({ opacity: p.get() === 0 ? 0 : 0.7 * (1 - p.get()), transform: [{ scale: 0.3 + p.get() }] }));
  return <Animated.View style={[styles.ripple, { borderColor: theme.brand }, style]} />;
}

const styles = StyleSheet.create({
  scene: { width: 160, height: 120, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 22 },
  // Flat ovals on the ground, centred under the pin's tip.
  ripple: { position: 'absolute', bottom: 8, width: 120, height: 34, borderRadius: 60, borderWidth: 2 },
  shadow: { position: 'absolute', bottom: 19, width: 44, height: 12, borderRadius: 22 },
});
