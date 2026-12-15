import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { CalendarClock, ChevronRight, CircleCheck, CircleX, Star } from 'lucide-react-native';

import { Bone } from '@/components/shared/ui/skeleton';
import { Tap } from '@/components/shared/ui/tap';
import { common } from '@/constants/colors';
import { imageUri } from '@/lib/shared/catalog';
import { useTheme } from '@/lib/shared/use-theme';
import { STATUS_LABEL, UPCOMING, type BookingSummary } from '@/lib/shared/bookings';
import { dayLabel, money, timeLabel } from '@/lib/shared/format';

const date = (d: Date) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

/**
 * One booking in the list, order-list style: a status tile, what happened and when, the service and amount.
 * A completed booking without a review gets a "Rate & Review" strip; a star opens the review form with it picked.
 */
export function BookingCard({ booking: b }: { booking: BookingSummary }) {
  const theme = useTheme();
  const when = new Date(b.scheduledAt);
  const upcoming = UPCOMING.includes(b.status);
  const cancelled = b.status === 'cancelled' || b.status === 'refunded';
  const rate = b.status === 'completed' && !b.hasReview;

  const tile = upcoming
    ? { Icon: CalendarClock, bg: theme.iconSoft, ink: theme.icon }
    : cancelled
      ? { Icon: CircleX, bg: theme.dangerSoft, ink: theme.danger }
      : { Icon: CircleCheck, bg: theme.goodSoft, ink: theme.good };
  const title = upcoming
    ? STATUS_LABEL[b.status]
    : cancelled
      ? `${STATUS_LABEL[b.status]} on ${date(new Date(b.updatedAt))}`
      : `Completed on ${date(when)}`;
  // What was booked: the first package and how many more, else the requested service.
  const names = b.packageNames ?? [];
  const service = names.length ? `${names[0]}${names.length > 1 ? ` + ${names.length - 1} more` : ''}` : (b.serviceName ?? 'Service booking');
  const visit = `Visit ${dayLabel(when)}, ${timeLabel(when)}`;
  const open = () => router.push({ pathname: '/booking/[id]', params: { id: b.id } });

  return (
    <View style={styles.row}>
      <Tap label={`${title}. ${service}${upcoming ? `. ${visit}` : ''}`} role="link" onPress={open} to={0.98}>
        <View style={styles.top}>
          {b.coverImage ? (
            // The package photo, with a small status badge in the corner.
            <View>
              <Image source={{ uri: imageUri(b.coverImage) }} alt="" style={[styles.tile, { backgroundColor: theme.field }]} />
              <View style={[styles.badge, { backgroundColor: tile.ink, borderColor: theme.bg }]}>
                <tile.Icon size={12} color={common.white} strokeWidth={2.6} />
              </View>
            </View>
          ) : (
            <View style={[styles.tile, { backgroundColor: tile.bg }]}>
              <tile.Icon size={26} color={tile.ink} strokeWidth={2} />
            </View>
          )}
          <View style={styles.text}>
            <Text numberOfLines={1} style={[styles.title, { color: theme.fg }]}>
              {title}
            </Text>
            <Text numberOfLines={1} style={[styles.service, { color: theme.fg }]}>
              {service}
            </Text>
            {upcoming ? (
              <Text numberOfLines={1} style={[styles.note, { color: theme.icon }]}>
                {visit}
              </Text>
            ) : null}
            <Text numberOfLines={1} style={[styles.note, { color: theme.muted }]}>
              #{b.bookingNumber} · <Text style={cancelled && styles.struck}>{money(Number(b.totalAmount))}</Text>
              {upcoming ? ' · pay after service' : ''}
            </Text>
          </View>
          <ChevronRight size={20} color={theme.fg} strokeWidth={2.2} />
        </View>
      </Tap>

      {rate ? (
        <View style={[styles.rate, { backgroundColor: theme.field }]}>
          <Text style={[styles.rateLabel, { color: theme.fg }]}>Rate & Review</Text>
          <View style={styles.stars}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Tap key={n} label={`${n} star${n > 1 ? 's' : ''}`} onPress={() => router.push({ pathname: '/review/[id]', params: { id: b.id, rating: String(n) } })} to={0.8}>
                <Star size={24} color={theme.muted} strokeWidth={1.6} />
              </Tap>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

/** BookingCard while loading. Use inside a `Skeleton`. */
export function BookingCardSkeleton() {
  return (
    <View style={styles.row}>
      <View style={styles.top}>
        <Bone w={64} h={64} r={14} />
        <View style={[styles.text, styles.ghost]}>
          <Bone w="55%" h={15} />
          <Bone w="75%" h={12} />
          <Bone w="45%" h={12} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: 16, paddingVertical: 16, gap: 14 },
  ghost: { gap: 8, paddingRight: 34 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  tile: { width: 64, height: 64, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', right: -4, bottom: -4, width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
  title: { fontSize: 15.5, fontWeight: '700', letterSpacing: -0.2 },
  service: { fontSize: 13.5, fontWeight: '600', marginTop: 3 },
  note: { fontSize: 13, marginTop: 3, fontVariant: ['tabular-nums'] },
  struck: { textDecorationLine: 'line-through' },
  rate: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 12, paddingLeft: 16, paddingRight: 10, height: 56 },
  rateLabel: { fontSize: 13.5, fontWeight: '600' },
  stars: { flexDirection: 'row', gap: 12 },
});
