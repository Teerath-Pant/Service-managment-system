import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

type Props = { count: number; x: SharedValue<number>; width: number; color: string };

/** Pager dots: the current page's dot stretches as you swipe. `x` is the pager's scroll offset. */
export function PageDots({ count, x, width, color }: Props) {
  return (
    <View style={styles.row}>
      {Array.from({ length: count }, (_, i) => (
        <Dot key={i} index={i} x={x} width={width} color={color} />
      ))}
    </View>
  );
}

function Dot({ index, x, width, color }: { index: number; x: SharedValue<number>; width: number; color: string }) {
  const style = useAnimatedStyle(() => {
    const t = Math.max(0, 1 - Math.abs(x.value / width - index));
    return { width: 6 + t * 12, opacity: 0.2 + t * 0.8 };
  });
  return <Animated.View style={[styles.dot, { backgroundColor: color }, style]} />;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', gap: 5 },
  dot: { height: 6, borderRadius: 3 },
});
