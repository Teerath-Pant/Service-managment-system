import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/lib/shared/use-theme';

/** `onNote` turns the note into a link, e.g. "See all". */
export function SectionHead({ title, note, onNote }: { title: string; note?: string; onNote?: () => void }) {
  const theme = useTheme();
  return (
    <View style={styles.head}>
      <Text style={[styles.title, { color: theme.fg }]}>{title}</Text>
      {note ? (
        <Text role={onNote ? 'link' : undefined} onPress={onNote} style={[styles.note, { color: onNote ? theme.brandInk : theme.muted }, onNote && styles.link]}>
          {note}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 22, paddingBottom: 12 },
  title: { fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  note: { fontSize: 13, fontWeight: '500', fontVariant: ['tabular-nums'] },
  link: { fontWeight: '700' },
});
