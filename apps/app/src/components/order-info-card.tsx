import { StyleSheet, Text, View } from 'react-native';
import { MapPin, Wallet } from 'lucide-react-native';

import { useTheme } from '@/hooks/use-theme';
import { methodTitle } from '@/screens/checkout/methods';
import type { Order } from '@/store/app-store';
import { money } from '@/utils/format';

/** Where the service happens and how it is (or will be) paid. */
export function OrderInfoCard({ order }: { order: Order }) {
  const theme = useTheme();
  const paid = order.status === 'paid';
  const rows = [
    { icon: MapPin, title: `${order.address.label} · ${order.address.street}`, note: order.address.detail },
    {
      icon: Wallet,
      title: paid ? `Paid ${money(order.bill.total)}` : `Pay ${money(order.bill.total)} after the service`,
      note: paid ? methodTitle(order.method) : 'Cash or UPI to the professional',
    },
  ];

  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
      {rows.map(({ icon: Icon, title, note }, i) => (
        <View key={title}>
          {i > 0 ? <View style={[styles.divider, { backgroundColor: theme.line }]} /> : null}
          <View style={styles.row}>
            <Icon size={18} color={theme.fg} strokeWidth={2.1} />
            <View style={styles.text}>
              <Text style={[styles.title, { color: theme.fg }]}>{title}</Text>
              <Text style={[styles.note, { color: theme.muted }]}>{note}</Text>
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 14, borderRadius: 18, borderWidth: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  text: { flex: 1 },
  title: { fontSize: 14, fontWeight: '700' },
  note: { fontSize: 12.5, marginTop: 2 },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 12, marginLeft: 32 },
});
