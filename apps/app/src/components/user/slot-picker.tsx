import { useEffect, useRef, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { useTheme } from '@/lib/shared/use-theme';

type Props = { slots: string[]; booked: string[]; selected: string; onSelect: (slot: string) => void };

/**
 * One horizontal, scrollable row of time chips (like the days). Taken slots are dashed and can't be picked.
 * The row scrolls to the first free slot (or the picked one), so the times on offer are in view without a swipe.
 */
export function SlotPicker({ slots, booked, selected, onSelect }: Props) {
  const theme = useTheme();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const xs = useRef(new Map<string, number>());
  const target = selected || slots.find((s) => !booked.includes(s));
  const show = (x: number | undefined) => x !== undefined && scroll.current?.scrollTo({ x: Math.max(0, x - 8), animated: true });

  // A new day changes which slots are free; the chips stay where they are, so scroll from the saved positions.
  useEffect(() => {
    if (target) show(xs.current.get(target));
  }, [target]);

  return (
    <ScrollView ref={scroll} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row} role="radiogroup" aria-label="Time">
      {slots.map((slot) => {
        const taken = booked.includes(slot);
        const on = slot === selected;
        return (
          <Pressable
            key={slot}
            role="radio"
            aria-checked={on}
            aria-disabled={taken}
            aria-label={taken ? `${slot}, booked` : slot}
            disabled={taken}
            onPress={() => onSelect(slot)}
            onLayout={(e) => {
              xs.current.set(slot, e.nativeEvent.layout.x);
              // First layout: positions were unknown when the effect ran.
              if (slot === target) show(e.nativeEvent.layout.x);
            }}
            style={({ pressed }) => [
              styles.chip,
              {
                backgroundColor: on ? theme.primary : 'transparent',
                borderColor: on ? theme.primary : taken ? theme.faint : theme.line,
                borderStyle: taken ? 'dashed' : 'solid',
                opacity: taken ? 0.45 : pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.label, { color: on ? theme.onPrimary : theme.fg }, taken && styles.taken]}>
              {slot}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8, paddingHorizontal: 2 },
  chip: { minWidth: 76, height: 44, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 },
  label: { fontSize: 12.5, fontWeight: '600', fontVariant: ['tabular-nums'] },
  taken: { textDecorationLine: 'line-through' },
});
