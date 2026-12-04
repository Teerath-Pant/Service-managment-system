import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ChevronRight, Sparkles } from 'lucide-react-native';

import { Cover } from '@/components/ui/cover';
import { Tap } from '@/components/ui/tap';
import { tiles } from '@/constants/colors';
import { useTheme } from '@/hooks/use-theme';
import { itemLine, type Order } from '@/store/app-store';
import { money } from '@/utils/format';

import { StatusPill } from './status-pill';

const FALLBACK_ART = { icon: Sparkles, ...tiles.cleaning };

/** One booking in the list: tile, services, provider and slot, state and amount. Opens the booking. */
export function BookingCard({ order }: { order: Order }) {
  const theme = useTheme();
  const [first, ...rest] = order.items;
  const title = rest.length ? `${first.name} + ${rest.length} more` : first.name;
  const payLater = order.state === 'upcoming' && order.status === 'pay_after_service';

  return (
    <Tap label={`${title}, ${itemLine(first)}, ${order.state}`} role="link" onPress={() => router.push({ pathname: '/booking/[id]', params: { id: order.id } })} to={0.98}>
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
        <View style={styles.top}>
          <Cover art={first.art ?? FALLBACK_ART} alt="" width={56} height={56} iconSize={24} style={styles.tile} />
          <View style={styles.text}>
            <Text numberOfLines={1} style={[styles.title, { color: theme.fg }]}>
              {title}
            </Text>
            <Text numberOfLines={1} style={[styles.line, { color: theme.muted }]}>
              {itemLine(first)}
            </Text>
          </View>
          <ChevronRight size={18} color={theme.faint} strokeWidth={2.4} />
        </View>
        <View style={[styles.divider, { backgroundColor: theme.line }]} />
        <View style={styles.bottom}>
          <View style={styles.status}>
            <StatusPill state={order.state} />
            {payLater ? <Text style={[styles.note, { color: theme.muted }]}>Pay after service</Text> : null}
          </View>
          <Text style={[styles.amount, { color: order.state === 'cancelled' ? theme.muted : theme.fg }, order.state === 'cancelled' && styles.struck]}>
            {money(order.bill.total)}
          </Text>
        </View>
      </View>
    </Tap>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: 1, padding: 12 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tile: { borderRadius: 14 },
  text: { flex: 1 },
  title: { fontSize: 15, fontWeight: '700', letterSpacing: -0.2 },
  line: { fontSize: 12.5, marginTop: 3 },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 12 },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  status: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  note: { fontSize: 12, fontWeight: '600' },
  amount: { fontSize: 15.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
  struck: { textDecorationLine: 'line-through' },
});
