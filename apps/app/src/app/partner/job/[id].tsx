import { ActivityIndicator, Image, Linking, Platform, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { toast } from 'sonner-native';
import { CalendarClock, Camera, MapPin, Navigation, Phone, StickyNote, UserRound } from 'lucide-react-native';

import { BottomBar } from '@/components/ui/bottom-bar';
import { Button } from '@/components/ui/button';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Tap } from '@/components/ui/tap';
import { useTheme } from '@/hooks/use-theme';
import { imageUri } from '@/lib/catalog';
import { pickImage } from '@/lib/image';
import { NEXT_STEP, usePartnerJob, useUpdateJobStatus, useUploadJobImage } from '@/lib/partner';
import { StatusPill } from '@/screens/bookings/components/status-pill';
import { StatusTimeline } from '@/screens/bookings/components/status-timeline';
import { OrderLines } from '@/screens/checkout/components/order-lines';
import { InfoCard } from '@/screens/product-detail/components/info-card';
import { dayLabel, money, shortDate, timeLabel } from '@/utils/format';

/** One accepted job: customer, address with directions, items, photos and the next status step. */
export default function PartnerJobScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const job = usePartnerJob(id);
  const step = useUpdateJobStatus();
  const upload = useUploadJobImage();
  const j = job.data;

  if (job.isError) return <Redirect href="/partner" />;
  if (!j) {
    return (
      <View style={[styles.screen, { backgroundColor: theme.bg }]}>
        <ScreenHeader title="Job" />
        <ActivityIndicator style={styles.loading} color={theme.muted} />
      </View>
    );
  }

  const when = new Date(j.scheduledAt);
  const slot = `${dayLabel(when)}, ${timeLabel(when)}`;
  const a = j.address;
  const next = j.assignment.status === 'accepted' && j.status in NEXT_STEP ? NEXT_STEP[j.status as keyof typeof NEXT_STEP] : null;
  // Photo type follows the job: before work, after work, then proof of completion.
  const photoType = j.status === 'in_progress' ? 'after' : j.status === 'completed' ? 'completion' : 'before';
  const items = j.items.map((i) => ({ id: i.id, name: i.packageName, price: Number(i.unitPrice), qty: i.quantity, lineTotal: Number(i.totalPrice) }));
  const card = [styles.card, { backgroundColor: theme.surface, borderColor: theme.line }];
  const addressText = [a.addressLine1, a.addressLine2, a.landmark, a.city, a.postalCode].filter(Boolean).join(', ');

  const directions = () => {
    const q = a.latitude && a.longitude ? `${a.latitude},${a.longitude}` : encodeURIComponent(addressText);
    void Linking.openURL(Platform.OS === 'ios' ? `maps:?daddr=${q}` : `geo:0,0?q=${q}`);
  };
  const phone = a.phone ?? j.customer.phone;

  const addPhoto = async () => {
    const image = await pickImage({ camera: true });
    if (image) upload.mutate({ bookingId: j.id, type: photoType, image }, { onSuccess: () => toast.success('Photo added') });
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Job" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={job.isRefetching} onRefresh={() => void job.refetch()} />}
      >
        <View style={styles.head}>
          <View style={styles.flex}>
            <Text style={[styles.id, { color: theme.fg }]}>#{j.bookingNumber}</Text>
            <Text style={[styles.placed, { color: theme.muted }]}>Booked {shortDate(new Date(j.createdAt).getTime())}</Text>
          </View>
          <StatusPill status={j.status} />
        </View>

        <View style={card}>
          <View style={styles.customer}>
            <View style={[styles.avatar, { backgroundColor: theme.field }]}>
              <UserRound size={22} color={theme.fg} strokeWidth={2} />
            </View>
            <View style={styles.flex}>
              <Text style={[styles.name, { color: theme.fg }]}>{a.fullName ?? j.customer.name}</Text>
              <Text style={[styles.placed, { color: theme.muted }]}>{phone ?? 'No phone number'}</Text>
            </View>
            {phone ? (
              <Tap label={`Call ${j.customer.name}`} onPress={() => void Linking.openURL(`tel:${phone}`)} to={0.9}>
                <View style={[styles.round, { backgroundColor: theme.field }]}>
                  <Phone size={18} color={theme.fg} strokeWidth={2.2} />
                </View>
              </Tap>
            ) : null}
            <Tap label="Get directions" onPress={directions} to={0.9}>
              <View style={[styles.round, { backgroundColor: theme.primary }]}>
                <Navigation size={18} color={theme.onPrimary} strokeWidth={2.2} />
              </View>
            </Tap>
          </View>
        </View>

        <InfoCard
          rows={[
            { icon: CalendarClock, title: slot, note: 'Visit time' },
            {
              icon: MapPin,
              title: `${a.label ?? 'Address'} · ${a.addressLine1 ?? ''}`,
              note: [addressText, j.distanceKm !== null ? `${j.distanceKm} km away` : null].filter(Boolean).join(' · '),
            },
            ...(j.notes ? [{ icon: StickyNote, title: j.notes, note: 'Note from the customer' }] : []),
          ]}
        />

        <StatusTimeline status={j.status} placed={shortDate(new Date(j.createdAt).getTime())} slot={slot} partner="You" cancelReason={j.cancelReason} />

        <View style={card}>
          <OrderLines items={items} />
          <View style={[styles.total, { borderColor: theme.line }]}>
            <Text style={[styles.name, { color: theme.fg }]}>Collect after service</Text>
            <Text style={[styles.name, { color: theme.fg }]}>{money(Number(j.totalAmount))}</Text>
          </View>
        </View>

        <View style={card}>
          <View style={styles.photoHead}>
            <Text style={[styles.name, { color: theme.fg }]}>Photos</Text>
            {j.assignment.status === 'accepted' && j.status !== 'cancelled' ? (
              <Tap label={`Add a ${photoType} photo`} onPress={() => void addPhoto()} disabled={upload.isPending}>
                <View style={[styles.addPhoto, { backgroundColor: theme.field }]}>
                  {upload.isPending ? <ActivityIndicator size="small" color={theme.fg} /> : <Camera size={16} color={theme.fg} strokeWidth={2.2} />}
                  <Text style={[styles.addPhotoText, { color: theme.fg }]}>Add {photoType} photo</Text>
                </View>
              </Tap>
            ) : null}
          </View>
          {j.images.length ? (
            <View style={styles.photos}>
              {j.images.map((img) => (
                <View key={img.id}>
                  <Image source={{ uri: imageUri(img.imageUrl) }} alt={`${img.type} photo`} style={[styles.photo, { backgroundColor: theme.field }]} />
                  <Text style={[styles.photoType, { color: theme.muted }]}>{img.type}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={[styles.placed, { color: theme.muted }]}>Take a photo before you start and after you finish.</Text>
          )}
        </View>
      </ScrollView>

      {next ? (
        <BottomBar>
          <View style={styles.flex}>
            <Button
              label={next.label}
              loading={step.isPending}
              onPress={() => step.mutate({ bookingId: j.id, status: next.status }, { onSuccess: () => toast.success(next.status === 'completed' ? 'Job done. Collect the payment.' : 'Status updated') })}
            />
          </View>
        </BottomBar>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  loading: { marginTop: 40 },
  content: { paddingHorizontal: 16, paddingBottom: 24, gap: 10 },
  head: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 12 },
  id: { fontSize: 20, fontWeight: '800', letterSpacing: -0.4, fontVariant: ['tabular-nums'] },
  placed: { fontSize: 13, marginTop: 3 },
  card: { padding: 14, borderRadius: 18, borderWidth: 1 },
  customer: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 15.5, fontWeight: '700' },
  round: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  total: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: StyleSheet.hairlineWidth, marginTop: 12, paddingTop: 12 },
  photoHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  addPhoto: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 34, paddingHorizontal: 12, borderRadius: 17 },
  addPhotoText: { fontSize: 13, fontWeight: '700' },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  photo: { width: 96, height: 96, borderRadius: 12 },
  photoType: { fontSize: 11.5, marginTop: 4, textTransform: 'capitalize', textAlign: 'center' },
});
