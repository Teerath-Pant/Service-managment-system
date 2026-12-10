import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/lib/shared/use-theme';

/** "Service  Bathroom deep clean ……… 3 options": bold name, muted value, optional note on the right. */
export function OptionLabel({ name, value, note }: { name: string; value: string; note?: string }) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <Text numberOfLines={1} style={[styles.value, { color: theme.muted }]}>
        <Text style={[styles.name, { color: theme.fg }]}>{name} </Text>
        {value}
      </Text>
      {note ? <Text style={[styles.note, { color: theme.muted }]}>{note}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, marginBottom: 12 },
  name: { fontSize: 14.5, fontWeight: '700' },
  value: { flex: 1, fontSize: 14.5 },
  note: { fontSize: 12.5, fontWeight: '600' },
});
