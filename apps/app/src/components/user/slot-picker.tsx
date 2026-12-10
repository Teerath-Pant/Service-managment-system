import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/lib/shared/use-theme';

type Props = { slots: string[]; booked: string[]; selected: string; onSelect: (slot: string) => void };

/** Equal-width time chips. Taken slots are dashed and can't be picked. */
export function SlotPicker({ slots, booked, selected, onSelect }: Props) {
  const theme = useTheme();
  return (
    <View role="radiogroup" aria-label="Time" style={styles.row}>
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
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 7 },
  chip: { flex: 1, height: 44, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 },
  label: { fontSize: 12.5, fontWeight: '600', fontVariant: ['tabular-nums'] },
  taken: { textDecorationLine: 'line-through' },
});
