import { useCallback, useState } from 'react';
import { ActivityIndicator, Linking, StyleSheet, Text, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { Image } from 'expo-image';
import { ThemedRefreshControl } from '@/components/shared/ui/refresh-control';
import { Redirect, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { toast } from 'sonner-native';
import { CalendarClock, Camera, ClipboardList, MapPin, Phone, StickyNote, UserRound } from 'lucide-react-native';

import { DirectionsButton } from '@/components/partner/directions-button';
import { DetailSkeleton } from '@/components/shared/screen-skeletons';
import { PhotoViewer } from '@/components/shared/photo-viewer';

import { BottomBar } from '@/components/shared/ui/bottom-bar';
import { Button } from '@/components/shared/ui/button';
import { FormScrollView } from '@/components/shared/ui/form-scroll-view';
import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { Tap } from '@/components/shared/ui/tap';
import { TextField } from '@/components/shared/ui/text-field';
import { useTheme } from '@/lib/shared/use-theme';
import { imageUri } from '@/lib/shared/catalog';
import { pickImage } from '@/lib/shared/image';
import { MAX_BEFORE_PHOTOS, NEXT_STEP, usePartnerJob, useSubmitReport, useUpdateJobStatus, useUploadJobImage } from '@/lib/partner';
import { StatusPill } from '@/components/shared/status-pill';
import { StatusTimeline } from '@/components/shared/status-timeline';
import { OrderLines } from '@/components/shared/order-lines';
import { InfoCard } from '@/components/shared/info-card';
import { dayLabel, money, shortDate, timeLabel } from '@/lib/shared/format';

/** One accepted job: customer, address with directions, items, photos and the next status step. */
export default function PartnerJobScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const job = usePartnerJob(id);
  const step = useUpdateJobStatus();
  const upload = useUploadJobImage();
  const report = useSubmitReport();
  const [description, setDescription] = useState('');
  const [viewing, setViewing] = useState<string | null>(null);
  const j = job.data;

  // White status bar icons over the dark header.
  useFocusEffect(
    useCallback(() => {
      StatusBar.setStyle('light');
      return () => StatusBar.setStyle('auto');
    }, []),
  );

  if (job.isError) return <Redirect href="/partner" />;
  if (!j) {
    return (
      <View style={[styles.screen, { backgroundColor: theme.bg }]}>
        <ScreenHeader title="Job" fill={theme.live} />
        <DetailSkeleton person style={styles.ghost} />
      </View>
    );
  }

  const when = new Date(j.scheduledAt);
  const slot = `${dayLabel(when)}, ${timeLabel(when)}`;
  const a = j.address;
  const next = j.assignment.status === 'accepted' && j.status in NEXT_STEP ? NEXT_STEP[j.status as keyof typeof NEXT_STEP] : null;
  // Photo type follows the job: before work, after work, then proof of completion.
  const photoType = j.status === 'in_progress' ? 'after' : j.status === 'completed' ? 'completion' : 'before';
  // After arriving: 1-10 before photos and a description go to our team before the job can start.
  const reportSent = !!j.partnerReportSentAt;
  const beforeCount = j.images.filter((img) => img.type === 'before').length;
  const needsReport = j.status === 'partner_arrived' && !reportSent;
  // Before photos are locked once the report is sent.
  const canAddPhoto = j.assignment.status === 'accepted' && j.status !== 'cancelled' && (photoType !== 'before' || (!reportSent && beforeCount < MAX_BEFORE_PHOTOS));
  const items = j.items.map((i) => ({ id: i.id, name: i.packageName, price: Number(i.unitPrice), qty: i.quantity, lineTotal: Number(i.totalPrice) }));
  const card = [styles.card, { backgroundColor: theme.surface }];
  const addressText = [a.addressLine1, a.addressLine2, a.landmark, a.city, a.postalCode].filter(Boolean).join(', ');

  const directions = () => router.push({ pathname: '/partner/directions/[id]', params: { id: j.id } });
  const phone = a.phone ?? j.customer.phone;

  const addPhoto = async () => {
    const image = await pickImage({ camera: true });
    if (image) upload.mutate({ bookingId: j.id, type: photoType, image }, { onSuccess: () => toast.success('Photo added') });
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Job" fill={theme.live} />
      <FormScrollView
        contentContainerStyle={styles.content}
        refreshControl={<ThemedRefreshControl onRefresh={job.refetch} />}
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
            <View style={[styles.avatar, { backgroundColor: theme.iconSoft }]}>
              <UserRound size={22} color={theme.icon} strokeWidth={2} />
            </View>
            <View style={styles.flex}>
              <Text style={[styles.name, { color: theme.fg }]}>{a.fullName ?? j.customer.name}</Text>
              <Text style={[styles.placed, { color: theme.muted }]}>{phone ?? 'No phone number'}</Text>
            </View>
            {phone ? (
              <Tap label={`Call ${j.customer.name}`} onPress={() => void Linking.openURL(`tel:${phone}`)} to={0.9}>
                <View style={[styles.round, { backgroundColor: theme.iconSoft }]}>
                  <Phone size={18} color={theme.icon} strokeWidth={2.2} />
                </View>
              </Tap>
            ) : null}
            <DirectionsButton onPress={directions} />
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
            {canAddPhoto ? (
              <Tap label={`Add a ${photoType} photo`} onPress={() => void addPhoto()} disabled={upload.isPending}>
                <View style={[styles.addPhoto, { backgroundColor: theme.field }]}>
                  {upload.isPending ? <ActivityIndicator size="small" color={theme.fg} /> : <Camera size={16} color={theme.icon} strokeWidth={2.2} />}
                  <Text style={[styles.addPhotoText, { color: theme.fg }]}>Add {photoType} photo</Text>
                </View>
              </Tap>
            ) : null}
          </View>
          {j.images.length ? (
            <View style={styles.photos}>
              {j.images.map((img) => (
                <Tap key={img.id} label={`Open ${img.type} photo`} onPress={() => setViewing(imageUri(img.imageUrl) ?? null)} to={0.96}>
                  <Image source={{ uri: imageUri(img.imageUrl) }} alt={`${img.type} photo`} style={[styles.photo, { backgroundColor: theme.field }]} />
                  <Text style={[styles.photoType, { color: theme.muted }]}>{img.type}</Text>
                </Tap>
              ))}
            </View>
          ) : (
            <Text style={[styles.placed, { color: theme.muted }]}>Take a photo before you start and after you finish.</Text>
          )}
        </View>

        {needsReport ? (
          <View style={[card, styles.report]}>
            <View style={styles.reportHead}>
              <ClipboardList size={18} color={theme.icon} fill={theme.iconSoft} strokeWidth={2} />
              <Text style={[styles.name, { color: theme.fg }]}>Report to our team</Text>
            </View>
            <Text style={[styles.placed, { color: theme.muted }]}>
              Add 1 to {MAX_BEFORE_PHOTOS} before photos above ({beforeCount} added) and describe the problem. You can start the job once it is sent.
            </Text>
            <TextField
              label="What did you find?"
              placeholder="e.g. Compressor is fine, gas is low and the filter is blocked"
              value={description}
              onChangeText={setDescription}
              multiline
              maxLength={1000}
              error={description.length > 0 && description.trim().length < 10 ? 'At least 10 characters' : undefined}
            />
            <Button
              label={beforeCount ? 'Send report' : 'Add a before photo first'}
              disabled={!beforeCount || description.trim().length < 10}
              loading={report.isPending}
              onPress={() => report.mutate({ bookingId: j.id, description: description.trim() }, { onSuccess: () => toast.success('Report sent', { description: 'You can start the job now.' }) })}
            />
          </View>
        ) : reportSent ? (
          <InfoCard rows={[{ icon: ClipboardList, title: j.partnerReport ?? '', note: 'Your report to our team' }]} />
        ) : null}
      </FormScrollView>

      {next ? (
        <BottomBar>
          <View style={styles.flex}>
            <Button
              label={needsReport ? 'Send the report to start' : next.label}
              disabled={needsReport}
              loading={step.isPending}
              onPress={() => step.mutate({ bookingId: j.id, status: next.status }, { onSuccess: () => toast.success(next.status === 'completed' ? 'Job done. Collect the payment.' : 'Status updated') })}
            />
          </View>
        </BottomBar>
      ) : null}

      <PhotoViewer uri={viewing} onClose={() => setViewing(null)} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  // Loading: the skeleton starts where the content does.
  ghost: { paddingTop: 16 },
  // Room under the dark header before the first card.
  content: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 24, gap: 10 },
  head: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 12 },
  id: { fontSize: 20, fontWeight: '800', letterSpacing: -0.4, fontVariant: ['tabular-nums'] },
  placed: { fontSize: 13, marginTop: 3 },
  card: { padding: 14, borderRadius: 18 },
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
  report: { gap: 12 },
  reportHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  photoType: { fontSize: 11.5, marginTop: 4, textTransform: 'capitalize', textAlign: 'center' },
});
