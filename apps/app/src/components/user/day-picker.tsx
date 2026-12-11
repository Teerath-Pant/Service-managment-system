import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { useTheme } from '@/lib/shared/use-theme';
import { dayLabel } from '@/lib/shared/format';

type Props = { days: Date[]; selected: Date; onSelect: (day: Date) => void; disabled?: (day: Date) => boolean };

/** Horizontal day chips: "Today", "Tomorrow", then weekday and date. */
export function DayPicker({ days, selected, onSelect, disabled }: Props) {
  const theme = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row} role="radiogroup" aria-label="Day">
      {days.map((d) => {
        const on = d.getTime() === selected.getTime();
        const off = disabled?.(d) ?? false;
        const [top, bottom] = dayLabel(d).includes(',') ? dayLabel(d).split(', ') : [dayLabel(d), d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })];
        return (
          <Pressable
            key={d.getTime()}
            role="radio"
            aria-checked={on}
            aria-disabled={off}
            disabled={off}
            onPress={() => onSelect(d)}
            style={({ pressed }) => [
              styles.chip,
              { backgroundColor: on ? theme.primary : 'transparent', borderColor: on ? theme.primary : theme.line, opacity: off ? 0.4 : pressed ? 0.7 : 1 },
            ]}
          >
            <Text style={[styles.top, { color: on ? theme.onPrimary : theme.fg }]}>{top}</Text>
            <Text style={[styles.bottom, { color: on ? theme.onPrimary : theme.muted }]}>{bottom}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8, paddingHorizontal: 2 },
  chip: { minWidth: 76, height: 56, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  top: { fontSize: 13.5, fontWeight: '700' },
  bottom: { fontSize: 12, marginTop: 2, fontVariant: ['tabular-nums'] },
});
