import type { ComponentRef, RefObject } from 'react';
import { StyleSheet, Text, type View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';

import { useTheme } from '@/lib/shared/use-theme';

const BAR_H = 48;

type Props = {
  title: string;
  scrollY: SharedValue<number>;
  /** The screen content wrapped in a `BlurTargetView`; Android blurs only what is inside it. */
  target: RefObject<ComponentRef<typeof View> | null>;
};

/**
 * iOS-style collapsing header: hidden at the top, then a frosted bar with a small title fades in
 * once the screen's large title scrolls under the status bar. Render it after the content (expo-blur
 * only updates over content drawn before it).
 */
export function BlurHeader({ title, scrollY, target }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const shown = useAnimatedStyle(() => ({ opacity: interpolate(scrollY.get(), [20, 52], [0, 1], 'clamp') }));

  return (
    <Animated.View pointerEvents="none" style={[styles.bar, { height: insets.top + BAR_H, borderBottomColor: theme.line }, shown]}>
      <BlurView
        blurTarget={target}
        intensity={70}
        tint={theme.isDark ? 'dark' : 'light'}
        // Android 12+ gets the fast blur; older phones get a plain see-through bar.
        blurMethod="dimezisBlurViewSdk31Plus"
        style={StyleSheet.absoluteFill}
      />
      <Text numberOfLines={1} style={[styles.title, { color: theme.fg }]}>
        {title}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', top: 0, left: 0, right: 0, justifyContent: 'flex-end', borderBottomWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  title: { height: BAR_H, lineHeight: BAR_H, textAlign: 'center', fontSize: 17, fontWeight: '700', letterSpacing: -0.3, paddingHorizontal: 56 },
});
