import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/lib/shared/use-theme';
import { money } from '@/lib/shared/format';

import type { Bill } from '@/lib/user/pricing';

/** Price breakdown: item total, coupon, taxes, and the amount to pay. */
export function BillCard({ bill, count }: { bill: Bill; count: number }) {
  const theme = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
      <Row label={`Item total · ${count} ${count === 1 ? 'service' : 'services'}`} value={money(bill.subtotal)} />
      {bill.discount ? <Row label="Coupon discount" value={`−${money(bill.discount)}`} color={theme.good} /> : null}
      <Row label="Taxes" value={money(bill.taxes)} />
      <View style={[styles.divider, { backgroundColor: theme.line }]} />
      <View style={styles.row}>
        <Text style={[styles.totalLabel, { color: theme.fg }]}>To pay</Text>
        <Text style={[styles.total, { color: theme.fg }]}>{money(bill.total)}</Text>
      </View>
    </View>
  );
}

function Row({ label, value, color }: { label: string; value: string; color?: string }) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: theme.muted }]}>{label}</Text>
      <Text style={[styles.value, { color: color ?? theme.fg }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 14, borderRadius: 18, borderWidth: 1, gap: 11 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  label: { fontSize: 13.5 },
  value: { fontSize: 13.5, fontWeight: '700', fontVariant: ['tabular-nums'] },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 2 },
  totalLabel: { fontSize: 15.5, fontWeight: '800' },
  total: { fontSize: 17, fontWeight: '800', letterSpacing: -0.3, fontVariant: ['tabular-nums'] },
});
