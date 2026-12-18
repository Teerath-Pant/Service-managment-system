import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/lib/shared/use-theme';
import { STATUS_LABEL, UPCOMING, type BookingStatus } from '@/lib/shared/bookings';

/** Coloured label for a booking's status. */
export function StatusPill({ status, small }: { status: BookingStatus; small?: boolean }) {
  const theme = useTheme();
  // Waiting on a professional reads amber; booked and on the way, green.
  const [color, bg] =
    status === 'pending' || status === 'assigned'
      ? [theme.warn, theme.warnSoft]
      : UPCOMING.includes(status)
        ? [theme.good, theme.goodSoft]
        : status === 'completed'
          ? [theme.done, theme.doneSoft]
          : status === 'cancelled' || status === 'refunded'
            ? [theme.danger, theme.dangerSoft]
            : [theme.muted, theme.field];
  return (
    <View style={[styles.pill, small && styles.pillSmall, { backgroundColor: bg }]}>
      <Text style={[styles.label, small && styles.labelSmall, { color }]}>{STATUS_LABEL[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { justifyContent: 'center', height: 26, paddingHorizontal: 10, borderRadius: 13, alignSelf: 'flex-start' },
  pillSmall: { height: 20, paddingHorizontal: 8, borderRadius: 10 },
  label: { fontSize: 12, fontWeight: '700' },
  labelSmall: { fontSize: 10.5 },
});
