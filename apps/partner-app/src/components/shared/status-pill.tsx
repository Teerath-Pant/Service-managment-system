import { StyleSheet, Text, View } from 'react-native';

import { common } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';
import { STATUS_LABEL, UPCOMING, type BookingStatus } from '@/lib/shared/bookings';

/** Coloured label for a booking's status. */
export function StatusPill({ status, small }: { status: BookingStatus; small?: boolean }) {
  const theme = useTheme();
  // Waiting on a professional reads amber; booked and on the way, green.
  const bg =
    status === 'pending' || status === 'assigned'
      ? theme.warn
      : UPCOMING.includes(status)
        ? theme.good
        : status === 'completed'
          ? theme.done
          : status === 'cancelled' || status === 'refunded'
            ? theme.danger
            : theme.muted;
  return (
    <View style={[styles.pill, small && styles.pillSmall, { backgroundColor: bg }]}>
      <Text style={[styles.label, small && styles.labelSmall]}>{STATUS_LABEL[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { justifyContent: 'center', height: 26, paddingHorizontal: 10, borderRadius: 6, alignSelf: 'flex-start' },
  pillSmall: { height: 22, paddingHorizontal: 8, borderRadius: 5 },
  label: { color: common.white, fontSize: 12.5, fontWeight: '600', letterSpacing: 0.1 },
  labelSmall: { fontSize: 11.5 },
});
