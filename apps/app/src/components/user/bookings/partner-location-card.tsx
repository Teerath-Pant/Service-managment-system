import { StyleSheet, Text, View } from 'react-native';
import { BadgeCheck } from 'lucide-react-native';

import { useTheme } from '@/lib/shared/use-theme';
import { useAssignedPartnerLocation } from '@/lib/shared/bookings';

/** Where the accepted professional starts from (bookings.getAssignedPartnerLocation). */
export function PartnerLocationCard({ bookingId }: { bookingId: string }) {
  const theme = useTheme();
  const loc = useAssignedPartnerLocation(bookingId, true).data;
  if (!loc) return null;

  return (
    <View style={[styles.card, { backgroundColor: theme.surface }]}>
      <View>
        <View style={styles.row}>
          <Text style={[styles.title, { color: theme.fg }]}>{loc.partnerName}</Text>
          {loc.kycVerified ? <BadgeCheck size={16} color={theme.verified} strokeWidth={2.4} /> : null}
        </View>
        <Text style={[styles.note, { color: theme.muted }]}>
          {loc.distanceKm !== null ? `Based ${loc.distanceKm.toFixed(1)} km from you` : 'Base location shared'}
          {loc.kycVerified ? ' · ID verified' : ''}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 14, borderRadius: 18 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { fontSize: 15, fontWeight: '700' },
  note: { fontSize: 13, marginTop: 2 },
});
