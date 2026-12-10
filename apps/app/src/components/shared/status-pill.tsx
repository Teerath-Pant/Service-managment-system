import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/lib/shared/use-theme';
import { STATUS_LABEL, UPCOMING, type BookingStatus } from '@/lib/shared/bookings';

/** Coloured label for a booking's status. */
export function StatusPill({ status }: { status: BookingStatus }) {
  const theme = useTheme();
  const color = UPCOMING.includes(status)
    ? theme.good
    : status === 'completed'
      ? theme.done
      : status === 'cancelled' || status === 'refunded'
        ? theme.danger
        : theme.muted;
  return (
    <View style={[styles.pill, { backgroundColor: theme.field }]}>
      <Text style={[styles.label, { color }]}>{STATUS_LABEL[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { justifyContent: 'center', height: 26, paddingHorizontal: 10, borderRadius: 13, alignSelf: 'flex-start' },
  label: { fontSize: 12, fontWeight: '700' },
});
