import { useEffect, useRef, type ComponentRef } from 'react';
import { StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import Animated, { interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';

import { useTheme } from '@/lib/shared/use-theme';

const ITEM_H = 36;
const VISIBLE = 5;
const PAD = ITEM_H * ((VISIBLE - 1) / 2);
/** Full height of the picker, for parents that animate it open. */
export const WHEEL_H = ITEM_H * VISIBLE;

export type WheelColumn = {
  key: string;
  /** Read by screen readers, e.g. "Month". */
  label: string;
  items: string[];
  index: number;
  onChange: (index: number) => void;
  /** Items that can't be picked show faded. */
  disabled?: (index: number) => boolean;
  flex?: number;
  align?: 'left' | 'center' | 'right';
};

/** iOS-style spinning wheels side by side, sharing one highlight band. Same look on Android and iOS. */
export function WheelPicker({ columns }: { columns: WheelColumn[] }) {
  const theme = useTheme();
  return (
    <View style={styles.picker}>
      <View pointerEvents="none" style={[styles.band, { backgroundColor: theme.field }]} />
      {columns.map(({ key, ...column }) => (
        <Wheel key={key} {...column} />
      ))}
    </View>
  );
}

function Wheel({ label, items, index, onChange, disabled, flex = 1, align = 'center' }: Omit<WheelColumn, 'key'>) {
  const theme = useTheme();
  const ref = useRef<ComponentRef<typeof Animated.ScrollView>>(null);
  const y = useSharedValue(index * ITEM_H);
  const onScroll = useAnimatedScrollHandler((e) => {
    y.set(e.contentOffset.y);
  });

  // Follow the value when the parent changes it (e.g. a date clamped back into range).
  useEffect(() => {
    ref.current?.scrollTo({ y: index * ITEM_H, animated: true });
  }, [index]);

  const settle = (offset: number) => {
    const i = Math.max(0, Math.min(items.length - 1, Math.round(offset / ITEM_H)));
    if (i !== index) onChange(i);
  };
  const onEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => settle(e.nativeEvent.contentOffset.y);

  return (
    <Animated.ScrollView
      ref={ref}
      style={{ flex }}
      contentOffset={{ x: 0, y: index * ITEM_H }}
      contentContainerStyle={styles.content}
      snapToInterval={ITEM_H}
      decelerationRate="fast"
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
      scrollEventThrottle={16}
      onScroll={onScroll}
      onMomentumScrollEnd={onEnd}
      onScrollEndDrag={(e) => {
        if (!e.nativeEvent.velocity?.y) onEnd(e); // released without a flick: no momentum event follows
      }}
      accessible
      accessibilityRole="adjustable"
      aria-label={label}
      accessibilityValue={{ text: items[index] }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => settle((index + (e.nativeEvent.actionName === 'increment' ? 1 : -1)) * ITEM_H)}
    >
      {items.map((text, i) => (
        <WheelItem key={`${i}-${text}`} text={text} i={i} y={y} align={align} color={disabled?.(i) ? theme.faint : theme.fg} />
      ))}
    </Animated.ScrollView>
  );
}

type ItemProps = { text: string; i: number; y: SharedValue<number>; align: 'left' | 'center' | 'right'; color: string };

/** Fades and tilts away from the centre, like a drum. */
function WheelItem({ text, i, y, align, color }: ItemProps) {
  const style = useAnimatedStyle(() => {
    const d = (y.get() - i * ITEM_H) / ITEM_H;
    const a = Math.abs(d);
    return {
      opacity: interpolate(a, [0, 1, 2, 3], [1, 0.5, 0.25, 0.1], 'clamp'),
      transform: [{ perspective: 300 }, { rotateX: `${Math.max(-70, Math.min(70, d * 24))}deg` }, { scale: interpolate(a, [0, 2], [1, 0.9], 'clamp') }],
    };
  });
  return <Animated.Text style={[styles.item, { color, textAlign: align }, style]}>{text}</Animated.Text>;
}

const styles = StyleSheet.create({
  picker: { flexDirection: 'row', height: ITEM_H * VISIBLE, gap: 8, paddingHorizontal: 12 },
  band: { position: 'absolute', left: 0, right: 0, top: PAD, height: ITEM_H, borderRadius: 10 },
  content: { paddingVertical: PAD },
  item: { height: ITEM_H, lineHeight: ITEM_H, fontSize: 19, fontWeight: '500', fontVariant: ['tabular-nums'] },
});
