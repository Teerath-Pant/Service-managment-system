import type { ReactNode } from 'react';
import { Pressable, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { SPRING } from '@/constants/motion';

type Props = {
  children: ReactNode;
  label: string;
  onPress?: () => void;
  /** Scale while pressed. */
  to?: number;
  role?: 'button' | 'link';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Pressable that springs down while held. */
export function Tap({ children, label, onPress, to = 0.94, role = 'button', disabled, style }: Props) {
  const scale = useSharedValue(1);
  const press = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      role={role}
      aria-label={label}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      hitSlop={6}
      onPressIn={() => scale.set(withSpring(to, SPRING))}
      onPressOut={() => scale.set(withSpring(1, SPRING))}
      style={style}
    >
      <Animated.View style={press}>{children}</Animated.View>
    </Pressable>
  );
}
