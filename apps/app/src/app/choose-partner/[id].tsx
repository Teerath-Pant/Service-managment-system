import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { router, useLocalSearchParams } from 'expo-router';
import { toast } from 'sonner-native';
import { BadgeCheck, Briefcase, MapPin, Star, UserX } from 'lucide-react-native';

import { Button } from '@/components/ui/button';
import { ScreenHeader } from '@/components/ui/screen-header';
import { common } from '@/constants/colors';
import { useTheme } from '@/hooks/use-theme';
import { useAvailablePartners, useChoosePartner, type AvailablePartner } from '@/lib/bookings';

/**
 * Professionals near the booking's address who offer every service in it (server decides).
 * Picking one sends them the job; they accept or decline.
 */
export default function ChoosePartnerScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const partners = useAvailablePartners(id);
  const choose = useChoosePartner();

  const pick = (p: AvailablePartner) =>
    choose.mutate(
      { bookingId: id, partnerId: p.partnerId },
      {
        onSuccess: () => {
          toast.success(`Request sent to ${p.fullName}`, { description: 'You’ll be notified when they accept.' });
          router.replace({ pathname: '/booking/[id]', params: { id } });
        },
      },
    );

  const list = partners.data ?? [];

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Choose a professional" />
      {partners.isPending ? (
        <ActivityIndicator style={styles.loader} color={theme.muted} />
      ) : list.length === 0 ? (
        <View style={styles.empty}>
          <View style={[styles.emptyIcon, { backgroundColor: theme.field }]}>
            <UserX size={26} color={theme.muted} />
          </View>
          <Text style={[styles.emptyTitle, { color: theme.fg }]}>{partners.isError ? 'Could not load professionals' : 'No one nearby yet'}</Text>
          <Text style={[styles.emptyBody, { color: theme.muted }]}>
            {partners.isError ? 'Check your connection and try again.' : 'No professional near this address offers all these services right now. Our team will assign one for you.'}
          </Text>
          <View style={styles.emptyActions}>
            {partners.isError ? <Button label="Try again" onPress={() => void partners.refetch()} /> : null}
            <Button label="Go to my bookings" variant="outline" onPress={() => router.replace('/bookings')} />
          </View>
        </View>
      ) : (
        <FlatList
          data={list}
          keyExtractor={(p) => p.partnerId}
          contentContainerStyle={styles.list}
          ListHeaderComponent={<Text style={[styles.hint, { color: theme.muted }]}>{list.length} available near your address. Nearest and online first.</Text>}
          renderItem={({ item: p, index }) => (
            <Animated.View entering={FadeInDown.delay(index * 50).duration(320)} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
              <View style={styles.head}>
                <View style={[styles.avatar, { backgroundColor: theme.field }]}>
                  <Text style={[styles.initials, { color: theme.fg }]}>{initials(p.fullName)}</Text>
                  {p.onlineStatus ? <View style={[styles.online, { backgroundColor: theme.good, borderColor: theme.surface }]} /> : null}
                </View>
                <View style={styles.flex}>
                  <View style={styles.nameRow}>
                    <Text numberOfLines={1} style={[styles.name, { color: theme.fg }]}>
                      {p.fullName}
                    </Text>
                    {p.kycVerified ? <BadgeCheck size={17} color={theme.verified} strokeWidth={2.4} aria-label="ID verified" /> : null}
                  </View>
                  <View style={styles.meta}>
                    <Star size={13} color={common.star} fill={common.star} />
                    <Text style={[styles.metaText, { color: theme.fg }]}>{Number(p.averageRating).toFixed(1)}</Text>
                    <Text style={[styles.metaText, { color: theme.muted }]}>
                      ({p.totalReviews}) · {p.completedJobs} jobs
                    </Text>
                  </View>
                </View>
              </View>
              {p.bio ? (
                <Text numberOfLines={2} style={[styles.bio, { color: theme.muted }]}>
                  {p.bio}
                </Text>
              ) : null}
              <View style={styles.facts}>
                <Fact icon={MapPin} text={`${p.distanceKm.toFixed(1)} km away`} />
                <Fact icon={Briefcase} text={`${p.experienceYears} yr experience`} />
              </View>
              <Button label={`Choose ${p.fullName.split(' ')[0]}`} onPress={() => pick(p)} loading={choose.isPending && choose.variables?.partnerId === p.partnerId} disabled={choose.isPending} />
            </Animated.View>
          )}
        />
      )}
    </View>
  );
}

function Fact({ icon: Icon, text }: { icon: typeof MapPin; text: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.fact, { backgroundColor: theme.field }]}>
      <Icon size={13} color={theme.fg} strokeWidth={2.2} />
      <Text style={[styles.factText, { color: theme.fg }]}>{text}</Text>
    </View>
  );
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  loader: { marginTop: 48 },
  list: { padding: 16, gap: 12 },
  hint: { fontSize: 13, marginBottom: 4 },
  card: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  initials: { fontSize: 16, fontWeight: '800' },
  online: { position: 'absolute', right: 0, bottom: 0, width: 14, height: 14, borderRadius: 7, borderWidth: 2 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  name: { flexShrink: 1, fontSize: 16, fontWeight: '800', letterSpacing: -0.3 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  metaText: { fontSize: 13, fontVariant: ['tabular-nums'] },
  bio: { fontSize: 13.5, lineHeight: 19 },
  facts: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  fact: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 28, paddingHorizontal: 10, borderRadius: 14 },
  factText: { fontSize: 12.5, fontWeight: '600' },
  empty: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: 24 },
  emptyIcon: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 18, fontWeight: '700', letterSpacing: -0.3, marginTop: 16 },
  emptyBody: { fontSize: 14.5, lineHeight: 21, textAlign: 'center', marginTop: 6 },
  emptyActions: { alignSelf: 'stretch', gap: 10, marginTop: 20 },
});
