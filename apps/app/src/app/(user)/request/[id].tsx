import { useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { toast } from 'sonner-native';
import { ImagePlus, Info, Package, Plus, X } from 'lucide-react-native';
import { isInServiceArea, MIN_NOTICE_HOURS, SERVICE_AREA } from '@repo/shared/service-area';

import { DayPicker } from '@/components/user/day-picker';
import { SlotPicker } from '@/components/user/slot-picker';
import { BottomBar } from '@/components/shared/ui/bottom-bar';
import { Button } from '@/components/shared/ui/button';
import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { Tap } from '@/components/shared/ui/tap';
import { TextField } from '@/components/shared/ui/text-field';
import { useTheme } from '@/lib/shared/use-theme';
import { pickImage } from '@/lib/shared/image';
import { slotLabel, slotTime, useCreateRequest } from '@/lib/shared/bookings';
import { usePackages, useSubCategory } from '@/lib/shared/catalog';
import { ChoiceCard } from '@/components/user/checkout/choice-card';
import { useAppStore } from '@/lib/shared/app-store';
import { minutes, money } from '@/lib/shared/format';

// Same visit window as the web request form: 9 AM to 7 PM, today and the next 5 days.
const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
const LABELS = HOURS.map(slotLabel);
const DAY_COUNT = 6;
/** Server limit (createServiceRequestSchema.images). */
const MAX_PHOTOS = 5;
const isOpen = (slot: Date) => slot.getTime() >= Date.now() + MIN_NOTICE_HOURS * 60 * 60 * 1000;

function requestDays() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Array.from({ length: DAY_COUNT }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + i)).filter((d) =>
    HOURS.some((h) => isOpen(slotTime(d, h))),
  );
}

/** What a request for this package costs: same as the server (discount price if set, GST included). */
const requestTotal = (p: { basePrice: string; discountPrice: string | null }) => Number(p.discountPrice ?? p.basePrice);

/** Describe the problem for a sub-category; our team picks the professional (bookings.createRequest). */
export default function RequestScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const sub = useSubCategory(id);
  const { user, addresses, address } = useAppStore();
  const send = useCreateRequest();

  // The picked package prices the request (and the professional's earning), so one is required;
  // a sub-category without packages can't be requested.
  const packages = usePackages({ subCategoryId: id });
  const [packageId, setPackageId] = useState<string | null>(null);
  const picked = packages.data.find((p) => p.id === packageId) ?? null;
  const unavailable = packages.isSuccess && packages.data.length === 0;

  const [problem, setProblem] = useState('');
  // Data URLs, sent with the request and uploaded by the server.
  const [photos, setPhotos] = useState<string[]>([]);
  const addPhoto = async () => {
    const image = await pickImage();
    if (image) setPhotos((list) => [...list, image].slice(0, MAX_PHOTOS));
  };
  const days = requestDays();
  const [day, setDay] = useState(days[0]);
  const [slot, setSlot] = useState<string | null>(null);
  const taken = LABELS.filter((_, i) => !isOpen(slotTime(day, HOURS[i])));
  const pickedSlot = slot && !taken.includes(slot) ? slot : null;

  const served = addresses.filter((a) => a.raw && isInServiceArea(a.raw));
  const [pickedAddress, setPickedAddress] = useState<string | null>(null);
  const addressId = pickedAddress ?? (served.find((a) => a.id === address?.id) ?? served[0])?.id ?? null;

  const ready = problem.trim().length >= 5 && !!addressId && !!pickedSlot && !!picked;
  let sendLabel = 'Choose a package';
  if (picked) sendLabel = `Send request · ${money(requestTotal(picked))}`;
  else if (unavailable) sendLabel = 'Not available yet';

  const submit = () => {
    if (!addressId || !pickedSlot || !picked) return;
    send.mutate(
      {
        subCategoryId: id,
        addressId,
        problem: problem.trim(),
        images: photos,
        scheduledAt: slotTime(day, HOURS[LABELS.indexOf(pickedSlot)]),
        packageId: picked.id,
      },
      {
        onSuccess: (b) => {
          toast.success('Request sent', { description: 'We’ll assign a professional and let you know.' });
          router.replace({ pathname: '/booking/[id]', params: { id: b.id } });
        },
      },
    );
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title={sub.data?.name ?? 'Describe your problem'} />
      {sub.isPending ? (
        <ActivityIndicator style={styles.loading} color={theme.muted} />
      ) : unavailable ? (
        <View style={styles.content}>
          <View style={[styles.info, { backgroundColor: theme.field }]}>
            <Info size={18} color={theme.fg} strokeWidth={2.2} />
            <Text style={[styles.infoText, { color: theme.fg }]}>
              This service can’t be booked yet: its prices aren’t set up. Please check back soon or pick another service.
            </Text>
          </View>
        </View>
      ) : (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <View style={[styles.info, { backgroundColor: theme.field }]}>
            <Info size={18} color={theme.fg} strokeWidth={2.2} />
            <Text style={[styles.infoText, { color: theme.fg }]}>
              Available in {SERVICE_AREA.city}. Our team picks the right professional for you.
            </Text>
          </View>

          {packages.data.length ? (
            <View style={styles.section}>
              <Text style={[styles.title, { color: theme.fg }]}>Choose a package</Text>
              <Text style={[styles.note, { color: theme.muted }]}>This is what you pay, after the service.</Text>
              {packages.data.map((p) => (
                <ChoiceCard
                  key={p.id}
                  icon={Package}
                  title={p.name}
                  note={`${money(requestTotal(p))}${Number(p.taxPercentage) > 0 ? ` (incl. ${Number(p.taxPercentage)}% GST)` : ''} · ${minutes(p.durationMinutes)}`}
                  selected={p.id === packageId}
                  onPress={() => setPackageId(p.id)}
                />
              ))}
            </View>
          ) : null}

          <TextField
            label="What is the problem?"
            placeholder="e.g. AC is running but not cooling since yesterday"
            value={problem}
            onChangeText={setProblem}
            multiline
            maxLength={1000}
            error={problem.length > 0 && problem.trim().length < 5 ? 'Tell us a little more' : undefined}
          />

          <View style={styles.section}>
            <Text style={[styles.title, { color: theme.fg }]}>Photos (optional)</Text>
            <Text style={[styles.note, { color: theme.muted }]}>Up to {MAX_PHOTOS} photos of the problem help the professional come prepared.</Text>
            <View style={styles.photos}>
              {photos.map((uri, i) => (
                <View key={uri.slice(-32) + i}>
                  <Image source={{ uri }} alt={`Photo ${i + 1}`} style={[styles.photo, { backgroundColor: theme.field }]} />
                  <Tap label={`Remove photo ${i + 1}`} onPress={() => setPhotos((list) => list.filter((_, j) => j !== i))} style={[styles.remove, { backgroundColor: theme.scrim }]}>
                    <X size={14} color="#fff" strokeWidth={2.6} />
                  </Tap>
                </View>
              ))}
              {photos.length < MAX_PHOTOS ? (
                <Tap label="Add a photo" onPress={() => void addPhoto()}>
                  <View style={[styles.photo, styles.addPhoto, { backgroundColor: theme.field }]}>
                    <ImagePlus size={22} color={theme.fg} strokeWidth={2} />
                  </View>
                </Tap>
              ) : null}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={[styles.title, { color: theme.fg }]}>When should the professional come?</Text>
            <Text style={[styles.note, { color: theme.muted }]}>Earliest visit is {MIN_NOTICE_HOURS} hours from now.</Text>
            {days.length ? (
              <>
                <DayPicker days={days} selected={day} onSelect={setDay} />
                <SlotPicker slots={LABELS} booked={taken} selected={pickedSlot ?? ''} onSelect={setSlot} />
              </>
            ) : null}
          </View>

          <View style={styles.section}>
            <Text style={[styles.title, { color: theme.fg }]}>Address</Text>
            {!user ? (
              <Text style={[styles.note, { color: theme.muted }]}>Log in to send your request.</Text>
            ) : served.length ? (
              served.map((a) => (
                <ChoiceCard key={a.id} icon={a.icon} title={`${a.label} · ${a.street}`} note={a.detail} selected={a.id === addressId} onPress={() => setPickedAddress(a.id)} />
              ))
            ) : (
              <Text style={[styles.note, { color: theme.muted }]}>
                {addresses.length ? `None of your addresses is in ${SERVICE_AREA.city}.` : 'No saved address yet.'}
              </Text>
            )}
            {user ? (
              <Pressable role="button" onPress={() => router.push('/address-form')} style={({ pressed }) => [styles.add, { opacity: pressed ? 0.55 : 1 }]}>
                <Plus size={17} color={theme.accentInk} strokeWidth={2.6} />
                <Text style={[styles.addLabel, { color: theme.accentInk }]}>Add an address</Text>
              </Pressable>
            ) : null}
          </View>
        </ScrollView>
      )}
      <BottomBar>
        <View style={styles.screen}>
          {user ? (
            <Button label={sendLabel} onPress={submit} disabled={!ready} loading={send.isPending} />
          ) : (
            <Button label="Log in" onPress={() => router.push('/login')} />
          )}
        </View>
      </BottomBar>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  loading: { marginTop: 40 },
  content: { padding: 16, paddingTop: 4, gap: 20 },
  info: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: 14 },
  infoText: { flex: 1, fontSize: 13.5, lineHeight: 19, fontWeight: '600' },
  section: { gap: 10 },
  title: { fontSize: 15, fontWeight: '800', letterSpacing: -0.2 },
  note: { fontSize: 13, lineHeight: 18 },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  photo: { width: 76, height: 76, borderRadius: 12 },
  addPhoto: { alignItems: 'center', justifyContent: 'center' },
  remove: { position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  add: { height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  addLabel: { fontSize: 14.5, fontWeight: '700' },
});
