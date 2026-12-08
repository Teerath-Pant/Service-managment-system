import { useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { CalendarDays } from 'lucide-react-native';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { useTheme } from '@/hooks/use-theme';
import { UPCOMING, useMyBookings } from '@/lib/bookings';
import { BookingCard } from '@/screens/bookings/components/booking-card';
import { useAppStore } from '@/store/app-store';

type Tab = 'upcoming' | 'past';
const TABS = [
  { key: 'upcoming' as const, label: 'Upcoming' },
  { key: 'past' as const, label: 'Past' },
];

export default function BookingsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useAppStore();
  const bookings = useMyBookings(!!user);
  const [tab, setTab] = useState<Tab>('upcoming');

  // Upcoming: soonest visit first. Past: latest visit first.
  const shown = (bookings.data?.items ?? [])
    .filter((b) => (tab === 'upcoming') === UPCOMING.includes(b.status))
    .sort((a, b) => (tab === 'upcoming' ? 1 : -1) * (new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()));

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Text role="heading" style={[styles.title, { color: theme.fg }]}>
        Bookings
      </Text>
      <View style={styles.switch}>
        <Segmented options={TABS} value={tab} onChange={setTab} label="Booking list" />
      </View>

      {user && bookings.isPending ? (
        <View style={styles.empty}>
          <ActivityIndicator color={theme.muted} />
        </View>
      ) : shown.length ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={bookings.isRefetching} onRefresh={() => void bookings.refetch()} />}
        >
          {shown.map((booking, i) => (
            <Animated.View key={booking.id} entering={FadeInDown.delay(i * 60).duration(350)}>
              <BookingCard booking={booking} />
            </Animated.View>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.empty}>
          <View style={[styles.emptyIcon, { backgroundColor: theme.field }]}>
            <CalendarDays size={30} color={theme.fg} strokeWidth={1.8} />
          </View>
          <Text style={[styles.emptyTitle, { color: theme.fg }]}>{tab === 'upcoming' ? 'No upcoming bookings' : 'No past bookings yet'}</Text>
          <Text style={[styles.emptyNote, { color: theme.muted }]}>Book a trusted professional and it shows up here.</Text>
          <View style={styles.emptyAction}>
            {user ? <Button label="Book a service" onPress={() => router.navigate('/home')} /> : <Button label="Log in" onPress={() => router.push('/login')} />}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.9, paddingHorizontal: 16, paddingTop: 12 },
  switch: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6 },
  list: { padding: 16, gap: 12 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, paddingBottom: 40 },
  emptyIcon: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 18, fontWeight: '800', marginTop: 16, letterSpacing: -0.3 },
  emptyNote: { fontSize: 14, marginTop: 6, textAlign: 'center' },
  emptyAction: { alignSelf: 'stretch', marginTop: 20 },
});
