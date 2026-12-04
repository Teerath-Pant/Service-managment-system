import { useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { CalendarX2, Star } from 'lucide-react-native';

import { BillCard } from '@/components/bill-card';
import { OrderInfoCard } from '@/components/order-info-card';
import { BottomBar } from '@/components/ui/bottom-bar';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Cover } from '@/components/ui/cover';
import { ScreenHeader } from '@/components/ui/screen-header';
import { common, tiles } from '@/constants/colors';
import { ART, PROS } from '@/data/pros';
import { expertFor } from '@/data/reviews';
import { useTheme } from '@/hooks/use-theme';
import { ProAssignedCard } from '@/screens/bookings/components/pro-assigned-card';
import { RescheduleSheet } from '@/screens/bookings/components/reschedule-sheet';
import { StatusPill } from '@/screens/bookings/components/status-pill';
import { StatusTimeline } from '@/screens/bookings/components/status-timeline';
import { OrderLines } from '@/screens/checkout/components/order-lines';
import { useAppStore } from '@/store/app-store';
import { shortDate } from '@/utils/format';

export default function BookingScreen() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { orders, cancelOrder, rescheduleOrder } = useAppStore();
  const [picking, setPicking] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const order = orders.find((o) => o.id === id);

  if (!order) return <Redirect href="/bookings" />;

  const upcoming = order.state === 'upcoming';
  const review = order.review;
  // Item ids start with the provider id: "sparkle:bathroom:11 AM".
  const pro = PROS.find((p) => p.id === order.items[0]?.id.split(':')[0]);
  const expert = expertFor(pro?.id);
  const count = order.items.reduce((n, item) => n + item.qty, 0);
  const card = [styles.card, { backgroundColor: theme.surface, borderColor: theme.line }];

  // ponytail: cancel and reschedule only change local state; call the API once it has these endpoints.

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Booking" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Cover art={order.items[0]?.art ?? pro?.art ?? ART.Cleaning} alt={order.items[0]?.name ?? ''} width={width - 32} height={160} iconSize={56} style={styles.banner} />
        <View style={styles.head}>
          <View style={styles.headText}>
            <Text style={[styles.id, { color: theme.fg }]}>#{order.id}</Text>
            <Text style={[styles.placed, { color: theme.muted }]}>Placed {shortDate(order.placedAt)}</Text>
          </View>
          <StatusPill state={order.state} />
        </View>

        {upcoming ? <ProAssignedCard expert={expert} provider={order.items[0].detail ?? pro?.name ?? ''} tint={pro?.art ?? tiles.cleaning} slot={order.items[0].slot} /> : null}
        <StatusTimeline order={order} placed={shortDate(order.placedAt)} assigned={`${expert.name} is coming`} />
        <View style={card}>
          <OrderLines items={order.items} />
        </View>
        <OrderInfoCard order={order} />
        <BillCard bill={order.bill} count={count} />
        {review ? (
          <View style={card}>
            <Text style={[styles.reviewTitle, { color: theme.fg }]}>Your review</Text>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} size={18} color={n <= review.rating ? common.star : theme.track} fill={n <= review.rating ? common.star : 'transparent'} strokeWidth={1.6} />
              ))}
            </View>
            {review.tags.length ? <Text style={[styles.reviewNote, { color: theme.muted }]}>{review.tags.join(' · ')}</Text> : null}
            {review.text ? <Text style={[styles.reviewText, { color: theme.fg }]}>“{review.text}”</Text> : null}
          </View>
        ) : null}
      </ScrollView>

      {upcoming ? (
        <BottomBar>
          <View style={styles.half}>
            <Button label="Cancel" variant="outline" danger onPress={() => setCancelling(true)} />
          </View>
          <View style={styles.half}>
            <Button label="Reschedule" onPress={() => setPicking(true)} />
          </View>
        </BottomBar>
      ) : order.state === 'completed' ? (
        <BottomBar>
          <View style={styles.half}>
            <Button
              label={review ? 'Edit review' : 'Rate this service'}
              variant={review ? 'outline' : 'primary'}
              onPress={() => router.push({ pathname: '/review/[id]', params: { id: order.id } })}
            />
          </View>
        </BottomBar>
      ) : null}

      <ConfirmDialog
        open={cancelling}
        onClose={() => setCancelling(false)}
        onConfirm={() => cancelOrder(order.id)}
        icon={CalendarX2}
        title="Cancel this booking?"
        message="Your professional will be told right away."
        confirmLabel="Cancel booking"
        cancelLabel="Keep booking"
        danger
      />
      <RescheduleSheet
        open={picking}
        onClose={() => setPicking(false)}
        onConfirm={(slot) => {
          rescheduleOrder(order.id, slot);
          setPicking(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 16, paddingBottom: 24, gap: 10 },
  banner: { borderRadius: 18, marginTop: 4 },
  head: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  headText: { flex: 1 },
  id: { fontSize: 20, fontWeight: '800', letterSpacing: -0.4, fontVariant: ['tabular-nums'] },
  placed: { fontSize: 13, marginTop: 3 },
  card: { padding: 14, borderRadius: 18, borderWidth: 1 },
  half: { flex: 1 },
  reviewTitle: { fontSize: 15, fontWeight: '700' },
  stars: { flexDirection: 'row', gap: 4, marginTop: 8 },
  reviewNote: { fontSize: 13, marginTop: 8 },
  reviewText: { fontSize: 14, lineHeight: 20, marginTop: 6 },
});
