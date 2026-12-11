import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay } from 'react-native-reanimated';
import { Star } from 'lucide-react-native';

import { common } from '@/constants/colors';
import { pop } from '@/constants/motion';
import { useTheme } from '@/lib/shared/use-theme';

/** Five tappable stars; the ones up to the pick fill and pop in turn. */
export function StarRating({ value, onChange, size = 40 }: { value: number; onChange: (v: number) => void; size?: number }) {
  return (
    <View role="radiogroup" aria-label="Rating" style={styles.row}>
      {[1, 2, 3, 4, 5].map((n) => (
        <StarButton key={n} n={n} on={n <= value} value={value} size={size} onPress={() => onChange(n)} />
      ))}
    </View>
  );
}

function StarButton({ n, on, value, size, onPress }: { n: number; on: boolean; value: number; size: number; onPress: () => void }) {
  const theme = useTheme();
  const scale = useSharedValue(1);
  useEffect(() => {
    if (on) scale.set(withDelay((n - 1) * 45, pop(1.25)));
  }, [on, value, n, scale]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <Pressable role="radio" aria-checked={on} aria-label={`${n} star${n > 1 ? 's' : ''}`} hitSlop={4} onPress={onPress}>
      <Animated.View style={style}>
        <Star size={size} color={on ? common.star : theme.track} fill={on ? common.star : 'transparent'} strokeWidth={1.6} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
});
