import { useState } from 'react';
import { ActivityIndicator, Linking, StyleSheet, Text, View } from 'react-native';
import { KeyboardAvoidingView, KeyboardStickyView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { ThemedRefreshControl } from '@/components/shared/ui/refresh-control';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { toast } from 'sonner-native';
import * as Location from 'expo-location';
import { Camera, Phone, UserRound } from 'lucide-react-native';

import { DirectionsButton } from '@/components/partner/directions-button';
import { START_CODE_LENGTH, StartCode } from '@/components/partner/start-code';
import { DetailSkeleton } from '@/components/shared/screen-skeletons';
import { PhotoViewer } from '@/components/shared/photo-viewer';
import { FormScrollView } from '@/components/shared/ui/form-scroll-view';
import { Tap } from '@/components/shared/ui/tap';
import { TextField } from '@/components/shared/ui/text-field';
import { CartSection } from '@/components/common/cart/cart-section';
import { PageBar } from '@/components/common/cart/page-bar';
import { common } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';
import { imageUri } from '@/lib/shared/catalog';
import { pickImage } from '@/lib/shared/image';
import { currentPosition } from '@/lib/shared/location';
import { MAX_BEFORE_PHOTOS, NEXT_STEP, usePartnerJob, useStartOtpStatus, useSubmitReport, useUpdateJobStatus, useUploadJobImage } from '@/lib/partner';
import { StatusTimeline } from '@/components/shared/status-timeline';
import { OrderLines } from '@/components/shared/order-lines';
import { dayLabel, money, shortDate, timeLabel } from '@/lib/shared/format';

/** Height of the bottom bar above the safe area, for the list's bottom padding. */
const BAR_H = 78;

/** One accepted job in the cart's style: white blocks on a grey page, the next status step in a bar at the bottom. */
export default function PartnerJobScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const job = usePartnerJob(id);
  const step = useUpdateJobStatus();
  const upload = useUploadJobImage();
  const report = useSubmitReport();
  const [description, setDescription] = useState('');
  // What the customer told the partner, once the job asks for a start code.
  const [startCode, setStartCode] = useState('');
  const [viewing, setViewing] = useState<string | null>(null);
  // Marking "arrived" first reads the phone's position: the server checks it is at the customer's address.
  const [locating, setLocating] = useState(false);
  const j = job.data;
  // Asked for only once the partner has arrived; the server says whether the start code is switched on.
  const otp = useStartOtpStatus(id, j?.status === 'partner_arrived');

  if (job.isError) return <Redirect href="/partner" />;
  if (!j) {
    return (
      <View style={[styles.screen, { backgroundColor: theme.canvas }]}>
        <PageBar title="Job" />
        <DetailSkeleton person style={styles.ghost} />
      </View>
    );
  }

  const when = new Date(j.scheduledAt);
  const slot = `${dayLabel(when)}, ${timeLabel(when)}`;
  const placed = shortDate(new Date(j.createdAt).getTime());
  const a = j.address;
  const next = j.assignment.status === 'accepted' && j.status in NEXT_STEP ? NEXT_STEP[j.status as keyof typeof NEXT_STEP] : null;
  // Photo type follows the job: before work, after work, then proof of completion.
  const photoType = j.status === 'in_progress' ? 'after' : j.status === 'completed' ? 'completion' : 'before';
  // After arriving: 1-10 before photos and a description go to our team before the job can start.
  const reportSent = !!j.partnerReportSentAt;
  const beforeCount = j.images.filter((img) => img.type === 'before').length;
  const needsReport = j.status === 'partner_arrived' && !reportSent;
  const askCode = j.status === 'partner_arrived' && reportSent && !!otp.data?.required;
  const needsCode = askCode && (startCode.length !== START_CODE_LENGTH || !otp.data?.sent);
  // Photos only from "I've arrived" on; before photos are locked once the report is sent.
  const arrived = j.status === 'partner_arrived' || j.status === 'in_progress' || j.status === 'completed';
  const canAddPhoto = arrived && j.assignment.status === 'accepted' && (photoType !== 'before' || (!reportSent && beforeCount < MAX_BEFORE_PHOTOS));
  const items = j.items.map((i) => ({ id: i.id, name: i.packageName, price: Number(i.unitPrice), qty: i.quantity, lineTotal: Number(i.totalPrice) }));
  const addressText = [a.addressLine1, a.addressLine2, a.landmark, a.city, a.postalCode].filter(Boolean).join(', ');
  const reportOk = !!beforeCount && description.trim().length >= 10;

  const directions = () => router.push({ pathname: '/partner/directions/[id]', params: { id: j.id } });
  const phone = a.phone ?? j.customer.phone;

  const addPhoto = async () => {
    const image = await pickImage({ camera: true });
    if (image) upload.mutate({ bookingId: j.id, type: photoType, image }, { onSuccess: () => toast.success('Photo added') });
  };
  const sendReport = () =>
    report.mutate({ bookingId: j.id, description: description.trim() }, { onSuccess: () => toast.success('Report sent', { description: 'You can start the job now.' }) });
  const moveOn = async () => {
    if (!next) return;
    let location: { latitude: number; longitude: number; accuracyMeters?: number } | undefined;
    if (next.status === 'partner_arrived') {
      setLocating(true);
      try {
        if (!(await Location.requestForegroundPermissionsAsync()).granted) {
          toast.error('Allow location access', { description: 'We check that you are at the customer’s address before marking you as arrived.' });
          return;
        }
        const p = await currentPosition();
        location = { latitude: p.coords.latitude, longitude: p.coords.longitude, ...(p.coords.accuracy != null ? { accuracyMeters: p.coords.accuracy } : {}) };
      } catch {
        // The permission is already granted here, so say what is actually missing: the switch, or just a fix.
        const switchedOn = await Location.hasServicesEnabledAsync().catch(() => true);
        toast.error(switchedOn ? 'Could not find your location' : 'Location is switched off', {
          description: switchedOn ? 'Step near a window or outside, turn on Wi-Fi, and try again.' : 'Turn on Location in your phone settings, then try again.',
        });
        return;
      } finally {
        setLocating(false);
      }
    }
    step.mutate(
      { bookingId: j.id, status: next.status, ...(location ? { location } : {}), ...(askCode ? { otp: startCode } : {}) },
      {
        onSuccess: () => toast.success(next.status === 'completed' ? 'Job done. Collect the payment.' : 'Status updated'),
        // A wrong code counts against the tries: clear it and read how many are left.
        onError: () => {
          setStartCode('');
          void otp.refetch();
        },
      },
    );
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { backgroundColor: theme.canvas }]}>
      <PageBar title="Job" note={`#${j.bookingNumber} · Booked ${placed}`} />
      <FormScrollView
        contentContainerStyle={[styles.content, { paddingBottom: (next ? BAR_H + insets.bottom : 0) + 24 }]}
        refreshControl={<ThemedRefreshControl onRefresh={job.refetch} />}
      >
        <CartSection title="Customer">
          <View style={styles.customer}>
            <View style={[styles.avatar, { backgroundColor: theme.field }]}>
              <UserRound size={22} color={theme.fg} strokeWidth={2} />
            </View>
            <View style={styles.flex}>
              <Text style={[styles.name, { color: theme.fg }]}>{a.fullName ?? j.customer.name}</Text>
              <Text style={[styles.muted, { color: theme.muted }]}>{phone ?? 'No phone number'}</Text>
            </View>
            {phone ? (
              <Tap label={`Call ${j.customer.name}`} onPress={() => void Linking.openURL(`tel:${phone}`)} to={0.9}>
                <View style={[styles.round, { backgroundColor: theme.goodSoft }]}>
                  <Phone size={18} color={theme.good} strokeWidth={2.2} />
                </View>
              </Tap>
            ) : null}
            <DirectionsButton onPress={directions} />
          </View>
        </CartSection>

        <StatusTimeline status={j.status} placed={placed} slot={slot} partner="You" cancelReason={j.cancelReason} />

        <CartSection title="Visit details" delay={60}>
          <Detail label="TIME" title={slot} />
          <Detail
            label="ADDRESS"
            title={`${a.label ?? 'Address'} · ${a.addressLine1 ?? ''}`}
            note={[addressText, j.distanceKm !== null ? `${j.distanceKm} km away` : null].filter(Boolean).join(' · ')}
          />
          {j.notes ? <Detail label="NOTE" title={j.notes} /> : null}
        </CartSection>

        <CartSection title="Services" note={`${items.length} ${items.length === 1 ? 'service' : 'services'}`} delay={120}>
          <OrderLines items={items} />
          <View style={[styles.rule, { backgroundColor: theme.line }]} />
          <View style={styles.total}>
            <Text style={[styles.name, { color: theme.fg }]}>Collect after service</Text>
            <Text style={[styles.name, { color: theme.fg }]}>{money(Number(j.totalAmount))}</Text>
          </View>
        </CartSection>

        {arrived || j.images.length ? (
        <CartSection title="Photos" note={j.images.length ? undefined : 'Take a photo before you start and after you finish'} delay={180}>
          {j.images.length ? (
            <View style={styles.photos}>
              {j.images.map((img) => (
                <Tap key={img.id} label={`Open ${img.type} photo`} onPress={() => setViewing(imageUri(img.imageUrl) ?? null)} to={0.96}>
                  <Image source={{ uri: imageUri(img.imageUrl) }} alt={`${img.type} photo`} style={[styles.photo, { backgroundColor: theme.field }]} />
                  <Text style={[styles.photoType, { color: theme.muted }]}>{img.type}</Text>
                </Tap>
              ))}
            </View>
          ) : null}
          {canAddPhoto ? (
            <Tap label={`Add a ${photoType} photo`} onPress={() => void addPhoto()} disabled={upload.isPending} to={0.97}>
              <View style={[styles.soft, { backgroundColor: theme.field }]}>
                {upload.isPending ? <ActivityIndicator size="small" color={theme.fg} /> : <Camera size={16} color={theme.fg} strokeWidth={1.9} />}
                <Text style={[styles.softText, { color: theme.fg }]}>Add {photoType} photo</Text>
              </View>
            </Tap>
          ) : null}
        </CartSection>
        ) : null}

        {needsReport ? (
          <CartSection title="Report to our team" note={`Add 1 to ${MAX_BEFORE_PHOTOS} before photos (${beforeCount} added) and describe the problem`} delay={240}>
            <TextField
              label="What did you find?"
              placeholder="e.g. Compressor is fine, gas is low and the filter is blocked"
              value={description}
              onChangeText={setDescription}
              multiline
              maxLength={1000}
              error={description.length > 0 && description.trim().length < 10 ? 'At least 10 characters' : undefined}
            />
            <Tap label={beforeCount ? 'Send report' : 'Add a before photo first'} onPress={sendReport} disabled={!reportOk || report.isPending} to={0.97}>
              <View style={[styles.soft, { backgroundColor: theme.good, opacity: reportOk ? 1 : 0.45 }]}>
                {report.isPending ? (
                  <ActivityIndicator color={common.white} />
                ) : (
                  <Text style={[styles.softText, { color: common.white }]}>{beforeCount ? 'Send report' : 'Add a before photo first'}</Text>
                )}
              </View>
            </Tap>
          </CartSection>
        ) : reportSent ? (
          <CartSection title="Your report to our team" delay={240}>
            <Text style={[styles.body, { color: theme.fg }]}>{j.partnerReport ?? ''}</Text>
          </CartSection>
        ) : null}

        {askCode && otp.data ? (
          <CartSection title="Start code" delay={300}>
            <StartCode bookingId={j.id} status={otp.data} code={startCode} onChange={setStartCode} />
          </CartSection>
        ) : null}
      </FormScrollView>

      {next ? (
        // Pinned like the cart's bar; rides the keyboard while the report is being typed.
        <KeyboardStickyView style={[styles.bar, { paddingBottom: insets.bottom + 12, backgroundColor: theme.surface, shadowColor: theme.fg }]}>
          <Tap label={needsReport ? 'Send the report to start' : needsCode ? 'Enter the start code' : next.label} onPress={() => void moveOn()} disabled={needsReport || needsCode || step.isPending || locating} to={0.97}>
            <View style={[styles.go, { backgroundColor: theme.good, opacity: needsReport || needsCode ? 0.45 : 1 }]}>
              {step.isPending || locating ? <ActivityIndicator color={common.white} /> : <Text style={styles.goText}>{needsReport ? 'Send the report to start' : needsCode ? 'Enter the start code' : next.label}</Text>}
            </View>
          </Tap>
        </KeyboardStickyView>
      ) : null}

      <PhotoViewer uri={viewing} onClose={() => setViewing(null)} />
    </KeyboardAvoidingView>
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
  // Loading: the skeleton starts where the content does.
  ghost: { paddingTop: 16 },
  content: { paddingHorizontal: 14, paddingTop: 12, gap: 12 },
  customer: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 15.5, fontWeight: '700' },
  muted: { fontSize: 13, marginTop: 3 },
  body: { fontSize: 14, lineHeight: 20 },
  round: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  detail: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  label: { width: 64, marginTop: 3, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  detailTitle: { fontSize: 14.5, fontWeight: '700' },
  detailNote: { fontSize: 12.5, lineHeight: 17, marginTop: 2 },
  rule: { height: StyleSheet.hairlineWidth },
  total: { flexDirection: 'row', justifyContent: 'space-between' },
  soft: { height: 48, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  softText: { fontSize: 13, fontWeight: '600' },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  photo: { width: 96, height: 96, borderRadius: 12 },
  photoType: { fontSize: 11.5, marginTop: 4, textTransform: 'capitalize', textAlign: 'center' },
  // Soft shadow above the bar instead of a border.
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 14,
    paddingTop: 12,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -3 },
    elevation: 12,
  },
  go: { height: 54, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  goText: { color: common.white, fontSize: 14, fontWeight: '600' },
});
