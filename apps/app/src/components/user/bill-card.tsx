import { StyleSheet, Text, View } from 'react-native';

import { gstLabel } from '@repo/shared/gst';

import { useTheme } from '@/lib/shared/use-theme';
import { money } from '@/lib/shared/format';

import type { Bill } from '@/lib/user/pricing';

/** Price breakdown: item total, coupon, the amount to pay, and the GST inside it. `bare` drops the card (inside another block). */
export function BillCard({ bill, count, bare }: { bill: Bill; count: number; bare?: boolean }) {
  const theme = useTheme();
  const hasTax = bill.taxes > 0;
  return (
    <View style={[styles.card, bare ? styles.bare : { backgroundColor: theme.field }]}>
      <Row label={`Item total · ${count} ${count === 1 ? 'service' : 'services'}`} value={money(bill.subtotal)} />
      {bill.discount ? <Row label="Coupon discount" value={`−${money(bill.discount)}`} color={theme.good} /> : null}
      {/* Old bookings added GST on top, so it is a line of the bill there. */}
      {hasTax && !bill.taxIncluded ? <Row label={gstLabel(bill.taxRate, false)} value={money(bill.taxes)} /> : null}
      <View style={[styles.divider, { backgroundColor: bare ? theme.line : theme.bg }]} />
      <View style={styles.row}>
        <Text style={[styles.totalLabel, { color: theme.fg }]}>To pay</Text>
        <Text style={[styles.total, { color: theme.fg }]}>{money(bill.total)}</Text>
      </View>
      {hasTax && bill.taxIncluded ? (
        <Text style={[styles.gstNote, { color: theme.muted }]}>
          Includes {bill.taxRate > 0 ? `${bill.taxRate}% ` : ''}GST ({money(bill.taxes)})
        </Text>
      ) : null}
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
  card: { padding: 14, borderRadius: 18, gap: 11 },
  bare: { padding: 0 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  label: { fontSize: 13.5 },
  value: { fontSize: 13.5, fontWeight: '700', fontVariant: ['tabular-nums'] },
  divider: { height: 1, marginVertical: 2 },
  totalLabel: { fontSize: 15.5, fontWeight: '800' },
  total: { fontSize: 17, fontWeight: '800', letterSpacing: -0.3, fontVariant: ['tabular-nums'] },
  gstNote: { fontSize: 12.5, textAlign: 'right', marginTop: -6 },
});
