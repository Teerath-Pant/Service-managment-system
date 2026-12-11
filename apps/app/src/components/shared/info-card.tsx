import { Fragment } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

import { useTheme } from '@/lib/shared/use-theme';

export type InfoRow = { icon: LucideIcon; title: string; note: string };

/** Bordered card of icon rows split by hairlines. */
export function InfoCard({ rows }: { rows: InfoRow[] }) {
  const theme = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
      {rows.map(({ icon: Icon, title, note }, i) => (
        <Fragment key={title}>
          {i > 0 ? <View style={[styles.divider, { backgroundColor: theme.line }]} /> : null}
          <View style={styles.row}>
            <Icon size={19} color={theme.fg} strokeWidth={2} />
            <View style={styles.text}>
              <Text style={[styles.title, { color: theme.fg }]}>{title}</Text>
              <Text style={[styles.note, { color: theme.muted }]}>{note}</Text>
            </View>
          </View>
        </Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 13 },
  text: { flex: 1 },
  title: { fontSize: 14, fontWeight: '700', letterSpacing: -0.1 },
  note: { fontSize: 12.5, marginTop: 2 },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: 49 },
});
