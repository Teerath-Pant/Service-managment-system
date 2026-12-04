import { Easing, withSequence, withTiming } from 'react-native-reanimated';

export const SPRING = { damping: 18, stiffness: 260, mass: 0.7 };

/** Scale past the target, then settle. */
export const pop = (peak: number) =>
  withSequence(
    withTiming(peak, { duration: 140, easing: Easing.out(Easing.back(2.4)) }),
    withTiming(1, { duration: 190, easing: Easing.out(Easing.cubic) }),
  );
