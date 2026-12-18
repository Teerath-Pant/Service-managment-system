import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { useTheme } from '@/lib/shared/use-theme';

/** The pulse every bone of one skeleton follows, so they breathe together. */
const Pulse = createContext<SharedValue<number> | null>(null);

/**
 * A loading placeholder shaped like the content it stands in for. Put `Bone`s inside, laid out like
 * the real thing, so nothing jumps when the content arrives. Screen readers hear "Loading".
 */
export function Skeleton({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const pulse = useSharedValue(0);
  const still = useReducedMotion();

  useEffect(() => {
    if (still) return;
    pulse.set(withRepeat(withTiming(1, { duration: 850, easing: Easing.inOut(Easing.quad) }), -1, true));
    return () => cancelAnimation(pulse);
  }, [pulse, still]);

  return (
    <Pulse.Provider value={pulse}>
      <View style={style} role="progressbar" aria-label="Loading" aria-busy>
        {children}
      </View>
    </Pulse.Provider>
  );
}

type BoneProps = {
  w: DimensionValue;
  h: number;
  r?: number;
  /** A circle (or a pill, when wider than tall). */
  round?: boolean;
  /** On a grey `field` card: pulses from the page colour instead, so it still shows. */
  inset?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** One grey block of a skeleton. Width and height take numbers or percentages. */
export function Bone({ w, h, r = 6, round, inset, style }: BoneProps) {
  const theme = useTheme();
  const pulse = useContext(Pulse);
  const from = inset ? theme.bg : theme.field;
  const tone = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(pulse?.get() ?? 0, [0, 1], [from, theme.line]),
  }));
  return <Animated.View style={[{ width: w, height: h, borderRadius: round ? h / 2 : r }, tone, style]} />;
}
