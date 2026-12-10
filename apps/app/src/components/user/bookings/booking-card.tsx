import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { CalendarClock, ChevronRight } from 'lucide-react-native';

import { VISITING_CHARGE } from '@repo/shared/service-area';

import { Tap } from '@/components/shared/ui/tap';
import { useTheme } from '@/lib/shared/use-theme';
import { STATUS_LABEL, UPCOMING, type BookingSummary } from '@/lib/shared/bookings';
import { dayLabel, money, timeLabel } from '@/lib/shared/format';

import { StatusPill } from '../../shared/status-pill';

/** One booking in the list: number, visit time, status and amount. Opens the booking. */
export function BookingCard({ booking: b }: { booking: BookingSummary }) {
  const theme = useTheme();
  const when = new Date(b.scheduledAt);
  const slot = `${dayLabel(when)}, ${timeLabel(when)}`;
  const cancelled = b.status === 'cancelled' || b.status === 'refunded';

  return (
    <Tap label={`Booking ${b.bookingNumber}, ${slot}, ${STATUS_LABEL[b.status]}`} role="link" onPress={() => router.push({ pathname: '/booking/[id]', params: { id: b.id } })} to={0.98}>
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
        <View style={styles.top}>
          <View style={[styles.tile, { backgroundColor: theme.field }]}>
            <CalendarClock size={24} color={theme.fg} strokeWidth={2} />
          </View>
          <View style={styles.text}>
            <Text numberOfLines={1} style={[styles.title, { color: theme.fg }]}>
              {slot}
            </Text>
            <Text numberOfLines={1} style={[styles.line, { color: theme.muted }]}>
              {b.serviceName ? `${b.serviceName} · ` : ''}#{b.bookingNumber}
            </Text>
          </View>
          <ChevronRight size={18} color={theme.faint} strokeWidth={2.4} />
        </View>
        <View style={[styles.divider, { backgroundColor: theme.line }]} />
        <View style={styles.bottom}>
          <View style={styles.status}>
            <StatusPill status={b.status} />
            {UPCOMING.includes(b.status) ? <Text style={[styles.note, { color: theme.muted }]}>Pay after service</Text> : null}
          </View>
          <Text style={[styles.amount, { color: cancelled ? theme.muted : theme.fg }, cancelled && styles.struck]}>{money(Number(b.totalAmount))}</Text>
        </View>
        {b.serviceSubCategoryId !== null && b.status === 'accepted' ? (
          <Text style={[styles.approved, { color: theme.good }]}>Order approved. Visiting charge {money(VISITING_CHARGE)} only.</Text>
        ) : null}
      </View>
    </Tap>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: 1, padding: 12 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tile: { width: 56, height: 56, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
  title: { fontSize: 15, fontWeight: '700', letterSpacing: -0.2 },
  line: { fontSize: 12.5, marginTop: 3, fontVariant: ['tabular-nums'] },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 12 },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  status: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  note: { fontSize: 12, fontWeight: '600' },
  amount: { fontSize: 15.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
  struck: { textDecorationLine: 'line-through' },
  approved: { fontSize: 12.5, fontWeight: '700', marginTop: 10 },
});
