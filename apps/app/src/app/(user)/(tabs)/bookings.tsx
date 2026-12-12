import { useState } from 'react';
import { ActivityIndicator, Image, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
// Gesture-handler's ScrollView, so the chips scroll sideways above the pull-to-refresh list.
import { ScrollView } from 'react-native-gesture-handler';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Search } from 'lucide-react-native';

import { Button } from '@/components/shared/ui/button';
import { Tap } from '@/components/shared/ui/tap';
import { PullScrollView } from '@/components/user/pull-scroll-view';
import { useTheme } from '@/lib/shared/use-theme';
import { STATUS_LABEL, UPCOMING, useMyBookings, type BookingSummary } from '@/lib/shared/bookings';
import { BookingCard } from '@/components/user/bookings/booking-card';
import { useAppStore } from '@/lib/shared/app-store';

type Filter = 'all' | 'upcoming' | 'completed' | 'cancelled';
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];
const EMPTY: Record<Filter, string> = {
  all: 'No bookings yet',
  upcoming: 'No upcoming bookings',
  completed: 'No completed bookings yet',
  cancelled: 'No cancelled bookings',
};

const matches = (b: BookingSummary, f: Filter) =>
  f === 'all' ||
  (f === 'upcoming' && UPCOMING.includes(b.status)) ||
  (f === 'completed' && b.status === 'completed') ||
  (f === 'cancelled' && (b.status === 'cancelled' || b.status === 'refunded'));

const time = (b: BookingSummary) => new Date(b.scheduledAt).getTime();

/** Every booking, order-list style: search, status filters, and a rate-it strip on completed ones. */
export default function BookingsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useAppStore();
  const bookings = useMyBookings(!!user);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();

  // Upcoming first (soonest visit on top), then the rest (latest first).
  const items = bookings.data?.items ?? [];
  const upcoming = items.filter((b) => UPCOMING.includes(b.status)).sort((a, b) => time(a) - time(b));
  const past = items.filter((b) => !UPCOMING.includes(b.status)).sort((a, b) => time(b) - time(a));
  const shown = [...upcoming, ...past]
    .filter((b) => matches(b, filter))
    .filter((b) => !term || `${b.bookingNumber} ${b.serviceName ?? ''} ${(b.packageNames ?? []).join(' ')} ${STATUS_LABEL[b.status]}`.toLowerCase().includes(term));

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <View style={[styles.search, { backgroundColor: theme.field }]}>
        <Search size={18} color={theme.muted} strokeWidth={2.3} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search your booking here"
          placeholderTextColor={theme.muted}
          selectionColor={theme.accent}
          aria-label="Search bookings"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          style={[styles.input, { color: theme.fg }, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
        />
      </View>

      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} role="tablist" aria-label="Filter bookings">
          {FILTERS.map((f) => {
            const on = f.key === filter;
            return (
              <Tap key={f.key} label={f.label} onPress={() => setFilter(f.key)} to={0.94}>
                <View role="tab" aria-selected={on} style={[styles.chip, on ? { backgroundColor: theme.primary, borderColor: theme.primary } : { borderColor: theme.line }]}>
                  <Text style={[styles.chipText, { color: on ? theme.onPrimary : theme.fg }]}>{f.label}</Text>
                </View>
              </Tap>
            );
          })}
        </ScrollView>
      </View>
      <View style={[styles.rule, { backgroundColor: theme.line }]} />

      {user && bookings.isPending ? (
        <View style={styles.empty}>
          <ActivityIndicator color={theme.muted} />
        </View>
      ) : shown.length ? (
        <PullScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
          {shown.map((booking, i) => (
            <Animated.View key={booking.id} entering={FadeInDown.delay(Math.min(i, 8) * 50).duration(320)}>
              {i > 0 ? <View style={[styles.rule, { backgroundColor: theme.line }]} /> : null}
              <BookingCard booking={booking} />
            </Animated.View>
          ))}
        </PullScrollView>
      ) : (
        // Scrollable even when empty, so pull-to-refresh still works.
        <PullScrollView contentContainerStyle={styles.empty}>
          <Image source={require('@/assets/images/empty-bookings.webp')} alt="" style={styles.emptyArt} />
          <Text style={[styles.emptyTitle, { color: theme.fg }]}>{term ? 'No bookings match' : EMPTY[filter]}</Text>
          <Text style={[styles.emptyNote, { color: theme.muted }]}>{term ? 'Try the booking ID or the service name.' : 'Book a trusted professional and it shows up here.'}</Text>
          {!term ? (
            <View style={styles.emptyAction}>
              {user ? <Button label="Book a service" onPress={() => router.navigate('/home')} /> : <Button label="Log in" onPress={() => router.push('/login')} />}
            </View>
          ) : null}
        </PullScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 9, height: 46, borderRadius: 12, marginHorizontal: 16, marginTop: 12, paddingHorizontal: 13 },
  input: { flex: 1, height: '100%', fontSize: 15.5, paddingVertical: 0 },
  chips: { paddingHorizontal: 16, paddingVertical: 14, gap: 8 },
  chip: { height: 36, paddingHorizontal: 16, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  chipText: { fontSize: 14, fontWeight: '600' },
  rule: { height: StyleSheet.hairlineWidth },
  list: { paddingBottom: 24 },
  empty: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, paddingBottom: 40 },
  emptyArt: { width: 216, height: 180 },
  emptyTitle: { fontSize: 18, fontWeight: '800', marginTop: 8, letterSpacing: -0.3 },
  emptyNote: { fontSize: 14, marginTop: 6, textAlign: 'center' },
  emptyAction: { alignSelf: 'stretch', marginTop: 20 },
});
