import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

export function SectionHead({ title, note }: { title: string; note?: string }) {
  const theme = useTheme();
  return (
    <View style={styles.head}>
      <Text style={[styles.title, { color: theme.fg }]}>{title}</Text>
      {note ? <Text style={[styles.note, { color: theme.muted }]}>{note}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 22, paddingBottom: 12 },
  title: { fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  note: { fontSize: 13, fontWeight: '500', fontVariant: ['tabular-nums'] },
});
