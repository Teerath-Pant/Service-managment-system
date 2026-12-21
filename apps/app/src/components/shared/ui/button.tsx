import { ActivityIndicator, StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeOut, LayoutAnimationConfig, LinearTransition, useAnimatedStyle, withTiming } from 'react-native-reanimated';

import { common } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';

import { Tap } from './tap';

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  /** `outline` is the quieter second action; `danger` turns its label red. */
  variant?: 'primary' | 'outline';
  danger?: boolean;
  /** Primary only: a brand colour in place of `primary`, with white text. */
  fill?: string;
  /** Shorter button for secondary bars. */
  small?: boolean;
  /** Only slightly rounded corners. */
  square?: boolean;
};

const MOVE = LinearTransition.duration(200);

/** Main action button. While `loading` it shows a spinner and ignores taps. Label, spinner and dimming animate in, so nothing blinks. */
export function Button({ label, onPress, disabled, loading, variant = 'primary', danger, fill, small, square }: Props) {
  const theme = useTheme();
  const off = disabled || loading;
  const outline = variant === 'outline';
  const ink = outline ? (danger ? theme.danger : theme.fg) : fill ? common.white : theme.onPrimary;
  const dim = disabled && !loading;
  const fade = useAnimatedStyle(() => ({ opacity: withTiming(dim ? 0.35 : 1, { duration: 200 }) }));

  return (
    <Tap label={label} onPress={onPress} disabled={off} to={0.97}>
      <Animated.View style={[styles.button, small && styles.small, square && styles.square, outline ? { borderWidth: 1, borderColor: theme.line } : { backgroundColor: fill ?? theme.primary }, fade]}>
        {/* No fade on first paint; only on later changes. */}
        <LayoutAnimationConfig skipEntering>
          {loading ? (
            <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(120)} layout={MOVE}>
              <ActivityIndicator color={ink} />
            </Animated.View>
          ) : null}
          <Animated.Text key={label} entering={FadeIn.duration(180)} layout={MOVE} style={[styles.label, small && styles.smallLabel, square && styles.squareLabel, { color: ink }]}>
            {label}
          </Animated.Text>
        </LayoutAnimationConfig>
      </Animated.View>
    </Tap>
  );
}

const styles = StyleSheet.create({
  button: { height: 56, borderRadius: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 16 },
  label: { fontSize: 16.5, fontWeight: '700', letterSpacing: -0.2, fontVariant: ['tabular-nums'] },
  small: { height: 44, borderRadius: 14 },
  smallLabel: { fontSize: 15 },
  square: { borderRadius: 8 },
  squareLabel: { fontSize: 14.5, fontWeight: '800', letterSpacing: 1.1, textTransform: 'uppercase' },
});
