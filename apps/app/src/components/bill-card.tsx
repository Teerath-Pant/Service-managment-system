import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { money } from '@/utils/format';

import { TAX_RATE, VISIT_FEE, type Bill } from '@/api/pricing';

/** Price breakdown: item total, promo, visit fee, GST, and the amount to pay. */
export function BillCard({ bill, count }: { bill: Bill; count: number }) {
  const theme = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
      <Row label={`Item total · ${count} ${count === 1 ? 'service' : 'services'}`} value={money(bill.subtotal)} />
      {bill.discount ? <Row label="Promo discount" value={`−${money(bill.discount)}`} color={theme.good} /> : null}
      <Row
        label="Visit fee"
        value={bill.visitFee ? money(bill.visitFee) : 'Free'}
        strike={bill.visitFee ? undefined : money(VISIT_FEE)}
        color={bill.visitFee ? undefined : theme.good}
      />
      <Row label={`Taxes (${Math.round(TAX_RATE * 100)}% GST)`} value={money(bill.taxes)} />
      <View style={[styles.divider, { backgroundColor: theme.line }]} />
      <View style={styles.row}>
        <Text style={[styles.totalLabel, { color: theme.fg }]}>To pay</Text>
        <Text style={[styles.total, { color: theme.fg }]}>{money(bill.total)}</Text>
      </View>
    </View>
  );
}

function Row({ label, value, strike, color }: { label: string; value: string; strike?: string; color?: string }) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: theme.muted }]}>{label}</Text>
      <View style={styles.values}>
        {strike ? <Text style={[styles.strike, { color: theme.faint }]}>{strike}</Text> : null}
        <Text style={[styles.value, { color: color ?? theme.fg }]}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 14, borderRadius: 18, borderWidth: 1, gap: 11 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  values: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  label: { fontSize: 13.5 },
  value: { fontSize: 13.5, fontWeight: '700', fontVariant: ['tabular-nums'] },
  strike: { fontSize: 12.5, textDecorationLine: 'line-through', fontVariant: ['tabular-nums'] },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 2 },
  totalLabel: { fontSize: 15.5, fontWeight: '800' },
  total: { fontSize: 17, fontWeight: '800', letterSpacing: -0.3, fontVariant: ['tabular-nums'] },
});
