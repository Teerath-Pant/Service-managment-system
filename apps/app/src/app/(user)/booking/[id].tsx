import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { DetailSkeleton } from '@/components/shared/screen-skeletons';
import { ThemedRefreshControl } from '@/components/shared/ui/refresh-control';
import { Redirect, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { toast } from 'sonner-native';
import { CalendarClock, CalendarX2, MapPin, StickyNote } from 'lucide-react-native';

import { bookingGst } from '@repo/shared/gst';
import { BillCard } from '@/components/user/bill-card';
import { BottomBar } from '@/components/shared/ui/bottom-bar';
import { Button } from '@/components/shared/ui/button';
import { ConfirmDialog } from '@/components/shared/ui/confirm-dialog';
import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { Tap } from '@/components/shared/ui/tap';
import { PhotoViewer } from '@/components/shared/photo-viewer';
import { tiles } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';
import { imageUri } from '@/lib/shared/catalog';
import { CANCELLABLE, PARTNER_ON_JOB, RESCHEDULABLE, UPCOMING, useCancelBooking, useMyBooking, useMyReviews, useRescheduleBooking } from '@/lib/shared/bookings';
import { ReviewCard } from '@/components/user/bookings/review-card';
import { BookAgainSheet } from '@/components/user/bookings/book-again-sheet';
import { PartnerLocationCard } from '@/components/user/bookings/partner-location-card';
import { ProAssignedCard } from '@/components/user/bookings/pro-assigned-card';
import { RescheduleSheet } from '@/components/user/bookings/reschedule-sheet';
import { StatusPill } from '@/components/shared/status-pill';
import { StatusTimeline } from '@/components/shared/status-timeline';
import { OrderLines } from '@/components/shared/order-lines';
import { InfoCard } from '@/components/shared/info-card';
import { dayLabel, shortDate, timeLabel } from '@/lib/shared/format';
import { useMyTickets } from '@/lib/shared/support';
import { SupportCard } from '@/components/user/bookings/support-card';

const PHOTO_GROUPS = [
  { type: 'issue', label: 'Your photos' },
  { type: 'before', label: 'Before service' },
  { type: 'after', label: 'After service' },
  { type: 'completion', label: 'Job completed' },
] as const;

export default function BookingScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const booking = useMyBooking(id);
  const cancel = useCancelBooking();
  const reschedule = useRescheduleBooking();
  const [picking, setPicking] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [rebooking, setRebooking] = useState(false);
  const [viewing, setViewing] = useState<string | null>(null);
  const b = booking.data;
  // Support tickets raised about this booking.
  const tickets = (useMyTickets().data?.items ?? []).filter((t) => t.bookingId === id);
  // The customer's own rating for this booking, if they left one.
  const myReview = useMyReviews().data?.items.find((r) => r.bookingId === id);

  // White clock and icons over the green header while this page is on screen.
  useFocusEffect(
    useCallback(() => {
      StatusBar.setStyle('light');
      return () => StatusBar.setStyle('auto');
    }, []),
  );

  if (booking.isError) return <Redirect href="/bookings" />;
  if (!b) {
    return (
      <View style={[styles.screen, { backgroundColor: theme.bg }]}>
        <ScreenHeader title="Booking" fill={theme.live} />
        <DetailSkeleton />
      </View>
    );
  }

  const when = new Date(b.scheduledAt);
  const slot = `${dayLabel(when)}, ${timeLabel(when)}`;
  const upcoming = UPCOMING.includes(b.status);
  const canCancel = CANCELLABLE.includes(b.status);
  const canReschedule = RESCHEDULABLE.includes(b.status);
  // A "describe your problem" request: the admin assigns its partner. It carries the package the
  // customer picked (older requests have none).
  const isRequest = b.serviceSubCategoryId !== null;
  const needsPartner = b.status === 'pending' && !b.partner;
  const canBookAgain = !isRequest && (b.status === 'completed' || b.status === 'cancelled');
  const items = b.items.length === 0
    ? [{ id: 'visit', name: `${b.serviceName ?? 'Service'} visit`, detail: 'Service request', price: Number(b.subtotal), qty: 1 }]
    : b.items.map((i) => ({ id: i.id, name: i.packageName, price: Number(i.unitPrice), qty: i.quantity, lineTotal: Number(i.totalPrice) }));
  const gst = bookingGst(b);
  const bill = {
    subtotal: Number(b.subtotal),
    discount: Number(b.discountAmount),
    taxes: gst.amount,
    total: Number(b.totalAmount),
    taxRate: gst.rate,
    taxIncluded: gst.included,
  };
  const count = b.items.length === 0 ? 1 : b.items.reduce((n, i) => n + i.quantity, 0);
  const card = [styles.card, { backgroundColor: theme.surface, borderColor: theme.line }];
  const a = b.address;

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Booking" fill={theme.live} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={<ThemedRefreshControl onRefresh={booking.refetch} />}
      >
        <View style={styles.head}>
          <View style={styles.headText}>
            <Text style={[styles.id, { color: theme.fg }]}>#{b.bookingNumber}</Text>
            <Text style={[styles.placed, { color: theme.muted }]}>Placed {shortDate(new Date(b.createdAt).getTime())}</Text>
          </View>
          <StatusPill status={b.status} />
        </View>

        {upcoming && b.partner ? (
          <ProAssignedCard
            partner={b.partner}
            note={b.status === 'assigned' ? 'Waiting for them to accept' : 'Your professional'}
            tint={tiles.cleaning}
            slot={b.status === 'assigned' ? undefined : slot}
          />
        ) : null}
        {needsPartner ? (
          <View style={card}>
            <Text style={[styles.cardTitle, { color: theme.fg }]}>No professional yet</Text>
            <Text style={[styles.cardNote, { color: theme.muted }]}>
              {isRequest ? 'Our team is reading your problem and will assign the right professional.' : 'Our team will assign a professional near you soon.'}
            </Text>
          </View>
        ) : null}
        {PARTNER_ON_JOB.includes(b.status) ? <PartnerLocationCard bookingId={b.id} /> : null}

        <StatusTimeline status={b.status} placed={shortDate(new Date(b.createdAt).getTime())} slot={slot} partner={b.partner?.name} cancelReason={b.cancelReason} />
        {/* No border here: a soft fill sets the services apart. */}
        <View style={[styles.card, { backgroundColor: theme.field, borderWidth: 0 }]}>
          <OrderLines items={items} />
        </View>
        <InfoCard
          rows={[
            { icon: CalendarClock, title: slot, note: 'Visit time' },
            { icon: MapPin, title: `${a.label ?? 'Address'} · ${a.addressLine1}`, note: [a.addressLine2, a.city, a.postalCode].filter(Boolean).join(', ') },
            ...(b.notes ? [{ icon: StickyNote, title: b.notes, note: isRequest ? 'Your problem' : 'Note for the professional' }] : []),
          ]}
        />
        {b.images.length ? (
          <View style={[card, styles.photoGroups]}>
            {/* Like the web: the customer's own photos, then the professional's before / after photos. */}
            {PHOTO_GROUPS.map(({ type, label }) => {
              const photos = b.images.filter((img) => img.type === type);
              if (!photos.length) return null;
              return (
                <View key={type}>
                  <Text style={[styles.cardTitle, { color: theme.fg }]}>
                    {label} <Text style={{ color: theme.muted }}>{photos.length}</Text>
                  </Text>
                  <View style={styles.photos}>
                    {photos.map((img) => (
                      <Tap key={img.id} label={`Open photo, ${label}`} onPress={() => setViewing(imageUri(img.imageUrl) ?? null)} to={0.96}>
                        <Image source={{ uri: imageUri(img.imageUrl) }} alt={label} style={[styles.photo, { backgroundColor: theme.field }]} />
                      </Tap>
                    ))}
                  </View>
                </View>
              );
            })}
          </View>
        ) : null}
        <BillCard bill={bill} count={count} />
        {b.hasReview ? (
          myReview ? (
            <ReviewCard rating={myReview.rating} review={myReview.review} createdAt={myReview.createdAt} />
          ) : (
            // ponytail: review list is the latest 50; older ones fall back to this line.
            <Text style={[styles.reviewed, { color: theme.muted }]}>Thanks, you rated this service.</Text>
          )
        ) : null}
        <SupportCard bookingId={b.id} bookingNumber={b.bookingNumber} tickets={tickets} />
      </ScrollView>

      {canCancel || canReschedule ? (
        <BottomBar>
          {canCancel ? (
            <View style={styles.half}>
              <Button label="Cancel" variant="outline" danger small onPress={() => setCancelling(true)} />
            </View>
          ) : null}
          {canReschedule ? (
            <View style={styles.half}>
              <Button label="Reschedule" small onPress={() => setPicking(true)} />
            </View>
          ) : null}
        </BottomBar>
      ) : canBookAgain || (b.status === 'completed' && !b.hasReview) ? (
        <BottomBar>
          {canBookAgain ? (
            <View style={styles.half}>
              <Button label="Book again" variant={b.hasReview || b.status !== 'completed' ? 'primary' : 'outline'} fill={theme.live} onPress={() => setRebooking(true)} />
            </View>
          ) : null}
          {b.status === 'completed' && !b.hasReview ? (
            <View style={styles.half}>
              <Button label="Rate service" fill={theme.live} onPress={() => router.push({ pathname: '/review/[id]', params: { id: b.id } })} />
            </View>
          ) : null}
        </BottomBar>
      ) : null}

      <ConfirmDialog
        open={cancelling}
        onClose={() => setCancelling(false)}
        // ponytail: fixed reason; add a reason picker if ops needs to see why customers cancel.
        onConfirm={() => cancel.mutate({ bookingId: b.id, reason: 'Cancelled by customer' }, { onSuccess: () => toast.success('Booking cancelled') })}
        icon={CalendarX2}
        title="Cancel this booking?"
        message={b.partner ? 'Your professional will be told right away.' : 'You can book again any time.'}
        confirmLabel="Cancel booking"
        cancelLabel="Keep booking"
        danger
      />
      <PhotoViewer uri={viewing} onClose={() => setViewing(null)} />
      {canBookAgain ? <BookAgainSheet booking={b} open={rebooking} onClose={() => setRebooking(false)} /> : null}
      <RescheduleSheet
        open={picking}
        busy={reschedule.isPending}
        onClose={() => setPicking(false)}
        onConfirm={(newSlot) =>
          reschedule.mutate(
            { bookingId: b.id, newSlot },
            {
              onSuccess: () => {
                setPicking(false);
                toast.success('Booking rescheduled', { description: `${dayLabel(newSlot)}, ${timeLabel(newSlot)}` });
              },
            },
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 16, paddingBottom: 24, gap: 10 },
  head: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 12 },
  headText: { flex: 1 },
  id: { fontSize: 20, fontWeight: '800', letterSpacing: -0.4, fontVariant: ['tabular-nums'] },
  placed: { fontSize: 13, marginTop: 3 },
  card: { padding: 14, borderRadius: 18, borderWidth: 1 },
  cardTitle: { fontSize: 15, fontWeight: '700' },
  cardNote: { fontSize: 13, marginTop: 4 },
  half: { flex: 1 },
  reviewed: { fontSize: 13, textAlign: 'center', marginTop: 4 },
  photoGroups: { gap: 16 },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
  photo: { width: 76, height: 76, borderRadius: 12 },
});
