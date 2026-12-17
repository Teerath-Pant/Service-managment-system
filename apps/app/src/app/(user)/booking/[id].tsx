import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { DetailSkeleton } from '@/components/shared/screen-skeletons';
import { ThemedRefreshControl } from '@/components/shared/ui/refresh-control';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { toast } from 'sonner-native';
import { CalendarX2 } from 'lucide-react-native';

import { bookingGst } from '@repo/shared/gst';
import { BillCard } from '@/components/user/bill-card';
import { ACTION_BAR_H, ActionBar, type BarAction } from '@/components/user/cart/action-bar';
import { CartSection } from '@/components/user/cart/cart-section';
import { PageBar } from '@/components/user/cart/page-bar';
import { ConfirmDialog } from '@/components/shared/ui/confirm-dialog';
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
  const insets = useSafeAreaInsets();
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

  if (booking.isError) return <Redirect href="/bookings" />;
  if (!b) {
    return (
      <View style={[styles.screen, { backgroundColor: theme.canvas }]}>
        <PageBar title="Booking" />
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
  const a = b.address;
  // The bottom bar: change an upcoming booking, or book again / rate a finished one. The green one goes last.
  const actions: BarAction[] = canCancel || canReschedule
    ? [
        ...(canCancel ? [{ label: 'Cancel', tone: 'danger' as const, onPress: () => setCancelling(true) }] : []),
        ...(canReschedule ? [{ label: 'Reschedule', onPress: () => setPicking(true) }] : []),
      ]
    : [
        ...(canBookAgain ? [{ label: 'Book again', tone: b.status === 'completed' && !b.hasReview ? ('ghost' as const) : undefined, onPress: () => setRebooking(true) }] : []),
        ...(b.status === 'completed' && !b.hasReview ? [{ label: 'Rate service', onPress: () => router.push({ pathname: '/review/[id]', params: { id: b.id } }) }] : []),
      ];

  return (
    <View style={[styles.screen, { backgroundColor: theme.canvas }]}>
      <PageBar title="Booking" note={`#${b.bookingNumber} · Placed ${shortDate(new Date(b.createdAt).getTime())}`} right={b.status === 'pending' ? undefined : <StatusPill status={b.status} />} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: (actions.length ? ACTION_BAR_H + insets.bottom : 0) + 24 }]}
        refreshControl={<ThemedRefreshControl onRefresh={booking.refetch} />}
      >
        {upcoming && b.partner ? (
          <ProAssignedCard
            partner={b.partner}
            note={b.status === 'assigned' ? 'Waiting for them to accept' : 'Your professional'}
            tint={tiles.cleaning}
            slot={b.status === 'assigned' ? undefined : slot}
          />
        ) : null}
        {needsPartner ? (
          <CartSection title="No professional yet">
            <Text style={[styles.text, { color: theme.muted }]}>
              {isRequest ? 'Our team is reading your problem and will assign the right professional.' : 'Our team will assign a professional near you soon.'}
            </Text>
          </CartSection>
        ) : null}
        {PARTNER_ON_JOB.includes(b.status) ? <PartnerLocationCard bookingId={b.id} /> : null}

        <StatusTimeline status={b.status} placed={shortDate(new Date(b.createdAt).getTime())} slot={slot} partner={b.partner?.name} cancelReason={b.cancelReason} />

        <CartSection title="Your services" note={`${count} ${count === 1 ? 'service' : 'services'}`} delay={60}>
          <OrderLines items={items} />
        </CartSection>

        <CartSection title="Visit details" delay={120}>
          <Detail label="TIME" title={slot} />
          <Detail label="ADDRESS" title={a.label ?? 'Address'} note={[a.addressLine1, a.addressLine2, a.city, a.postalCode].filter(Boolean).join(', ')} />
          {b.notes ? <Detail label={isRequest ? 'PROBLEM' : 'NOTE'} title={b.notes} /> : null}
        </CartSection>

        {b.images.length ? (
          <CartSection title="Photos" delay={180}>
            {/* Like the web: the customer's own photos, then the professional's before / after photos. */}
            {PHOTO_GROUPS.map(({ type, label }) => {
              const photos = b.images.filter((img) => img.type === type);
              if (!photos.length) return null;
              return (
                <View key={type}>
                  <Text style={[styles.groupTitle, { color: theme.fg }]}>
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
          </CartSection>
        ) : null}

        <CartSection title="Bill details" delay={240}>
          <BillCard bill={bill} count={count} bare />
        </CartSection>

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

      {actions.length ? <ActionBar actions={actions} /> : null}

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

/** One line of the visit details: a small label on the left, the value (and a quieter second line) on the right. */
function Detail({ label, title, note }: { label: string; title: string; note?: string }) {
  const theme = useTheme();
  return (
    <View style={styles.detail}>
      <Text style={[styles.label, { color: theme.muted }]}>{label}</Text>
      <View style={styles.flex}>
        <Text style={[styles.detailTitle, { color: theme.fg }]}>{title}</Text>
        {note ? <Text style={[styles.detailNote, { color: theme.muted }]}>{note}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  content: { paddingHorizontal: 14, paddingTop: 12, gap: 12 },
  text: { fontSize: 13.5, lineHeight: 19 },
  detail: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  label: { width: 64, marginTop: 3, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  detailTitle: { fontSize: 14.5, fontWeight: '700' },
  detailNote: { fontSize: 12.5, lineHeight: 17, marginTop: 2 },
  reviewed: { fontSize: 13, textAlign: 'center', marginTop: 4 },
  groupTitle: { fontSize: 14, fontWeight: '700' },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
  photo: { width: 76, height: 76, borderRadius: 12 },
});
