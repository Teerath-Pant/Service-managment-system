import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { Heart } from 'lucide-react-native';

import { common } from '@/constants/colors';

const DOTS = 6;
const FILL_SPRING = { damping: 9, stiffness: 260, mass: 0.6 };

type Props = { liked: boolean; size: number; /** Outline colour while not liked. */ offColor: string };

/**
 * Heart that fills red from the centre with a springy pop, plus a ring and a burst of dots, when liked.
 * Unliking just fades the red away. Nothing plays on first render.
 */
export function LikeHeart({ liked, size, offColor }: Props) {
  const fill = useSharedValue(liked ? 1 : 0);
  const burst = useSharedValue(1); // 0 → 1 plays the burst; 1 is at rest
  const mounted = useRef(false);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (liked) {
      fill.set(withSequence(withTiming(0, { duration: 0 }), withSpring(1, FILL_SPRING)));
      burst.set(withSequence(withTiming(0, { duration: 0 }), withTiming(1, { duration: 560, easing: Easing.out(Easing.cubic) })));
    } else {
      fill.set(withTiming(0, { duration: 180 }));
    }
  }, [liked, fill, burst]);

  const red = useAnimatedStyle(() => ({
    opacity: interpolate(fill.get(), [0, 0.15], [0, 1], 'clamp'),
    transform: [{ scale: Math.max(0, fill.get()) }],
  }));
  const ring = useAnimatedStyle(() => ({
    opacity: interpolate(burst.get(), [0, 0.15, 1], [0, 0.6, 0]),
    transform: [{ scale: interpolate(burst.get(), [0, 1], [0.3, 1.9]) }],
  }));

  return (
    <View style={{ width: size, height: size }} aria-hidden>
      <Animated.View pointerEvents="none" style={[styles.ring, { width: size * 1.2, height: size * 1.2, borderRadius: size, left: -size * 0.1, top: -size * 0.1, borderColor: common.heart }, ring]} />
      {Array.from({ length: DOTS }, (_, i) => (
        <Dot key={i} angle={(i / DOTS) * Math.PI * 2 - Math.PI / 2} size={size} burst={burst} color={i % 2 ? common.star : common.heart} />
      ))}
      <Heart size={size} color={offColor} strokeWidth={2.2} />
      <Animated.View style={[styles.fill, red]}>
        <Heart size={size} color={common.heart} fill={common.heart} strokeWidth={2.2} />
      </Animated.View>
    </View>
  );
}

/** One spark flying out from the heart and fading. */
function Dot({ angle, size, burst, color }: { angle: number; size: number; burst: SharedValue<number>; color: string }) {
  const style = useAnimatedStyle(() => {
    const d = interpolate(burst.get(), [0, 1], [size * 0.3, size * 1.05]);
    return {
      opacity: interpolate(burst.get(), [0, 0.15, 0.7, 1], [0, 1, 1, 0]),
      transform: [{ translateX: Math.cos(angle) * d }, { translateY: Math.sin(angle) * d }, { scale: interpolate(burst.get(), [0, 1], [1, 0.3]) }],
    };
  });
  return <Animated.View pointerEvents="none" style={[styles.dot, { backgroundColor: color, left: size / 2 - 2.5, top: size / 2 - 2.5 }, style]} />;
}

const styles = StyleSheet.create({
  ring: { position: 'absolute', borderWidth: 2 },
  dot: { position: 'absolute', width: 5, height: 5, borderRadius: 3 },
  fill: { position: 'absolute', top: 0, left: 0 },
});
