import { StyleSheet, Text, View } from 'react-native';

import { Tap } from '@/components/shared/ui/tap';
import { useTheme } from '@/lib/shared/use-theme';

type Props<K extends string | number> = { options: { key: K; label: string }[]; value: K | null; onChange: (key: K) => void };

/** Wrapping row of single-choice pills. */
export function Chips<K extends string | number>({ options, value, onChange }: Props<K>) {
  const theme = useTheme();
  return (
    <View role="radiogroup" style={styles.row}>
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Tap key={String(o.key)} label={o.label} onPress={() => onChange(o.key)}>
            <View aria-checked={on} style={[styles.chip, { backgroundColor: on ? theme.primary : theme.field }]}>
              <Text style={[styles.text, { color: on ? theme.onPrimary : theme.fg }]}>{o.label}</Text>
            </View>
          </Tap>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { height: 36, paddingHorizontal: 14, borderRadius: 18, justifyContent: 'center' },
  text: { fontSize: 13.5, fontWeight: '600' },
});
