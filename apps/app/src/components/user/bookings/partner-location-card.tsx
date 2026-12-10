import { Linking, Platform, StyleSheet, Text, View } from 'react-native';
import { BadgeCheck, Navigation } from 'lucide-react-native';

import { Tap } from '@/components/shared/ui/tap';
import { useTheme } from '@/lib/shared/use-theme';
import { useAssignedPartnerLocation } from '@/lib/shared/bookings';

/** Where the accepted professional starts from (bookings.getAssignedPartnerLocation), with a link to Maps. */
export function PartnerLocationCard({ bookingId }: { bookingId: string }) {
  const theme = useTheme();
  const loc = useAssignedPartnerLocation(bookingId, true).data;
  if (!loc) return null;

  const open = () => {
    const q = `${loc.latitude},${loc.longitude}`;
    void Linking.openURL(Platform.OS === 'ios' ? `maps:?q=${encodeURIComponent(loc.partnerName)}&ll=${q}` : `geo:${q}?q=${q}(${encodeURIComponent(loc.partnerName)})`);
  };

  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
      <View style={styles.flex}>
        <View style={styles.row}>
          <Text style={[styles.title, { color: theme.fg }]}>{loc.partnerName}</Text>
          {loc.kycVerified ? <BadgeCheck size={16} color={theme.verified} strokeWidth={2.4} /> : null}
        </View>
        <Text style={[styles.note, { color: theme.muted }]}>
          {loc.distanceKm !== null ? `Based ${loc.distanceKm.toFixed(1)} km from you` : 'Base location shared'}
          {loc.kycVerified ? ' · ID verified' : ''}
        </Text>
      </View>
      <Tap label="Open in Maps" onPress={open} to={0.9}>
        <View style={[styles.round, { backgroundColor: theme.primary }]}>
          <Navigation size={18} color={theme.onPrimary} strokeWidth={2.2} />
        </View>
      </Tap>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, borderWidth: 1 },
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { fontSize: 15, fontWeight: '700' },
  note: { fontSize: 13, marginTop: 2 },
  round: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
});
