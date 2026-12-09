import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { toast } from 'sonner-native';
import { Info, Plus } from 'lucide-react-native';
import { isInServiceArea, MIN_NOTICE_HOURS, SERVICE_AREA, VISITING_CHARGE } from '@repo/shared/service-area';

import { DayPicker } from '@/components/day-picker';
import { SlotPicker } from '@/components/slot-picker';
import { BottomBar } from '@/components/ui/bottom-bar';
import { Button } from '@/components/ui/button';
import { ScreenHeader } from '@/components/ui/screen-header';
import { TextField } from '@/components/ui/text-field';
import { useTheme } from '@/hooks/use-theme';
import { slotLabel, slotTime, useCreateRequest } from '@/lib/bookings';
import { useSubCategory } from '@/lib/catalog';
import { ChoiceCard } from '@/screens/checkout/components/choice-card';
import { useAppStore } from '@/store/app-store';
import { money } from '@/utils/format';

// Same visit window as the web request form: 9 AM to 7 PM, today and the next 5 days.
const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
const LABELS = HOURS.map(slotLabel);
const DAY_COUNT = 6;
const isOpen = (slot: Date) => slot.getTime() >= Date.now() + MIN_NOTICE_HOURS * 60 * 60 * 1000;

function requestDays() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Array.from({ length: DAY_COUNT }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + i)).filter((d) =>
    HOURS.some((h) => isOpen(slotTime(d, h))),
  );
}

/** Describe the problem for a sub-category; our team picks the professional (bookings.createRequest). */
export default function RequestScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const sub = useSubCategory(id);
  const { user, addresses, address } = useAppStore();
  const send = useCreateRequest();

  const [problem, setProblem] = useState('');
  const days = requestDays();
  const [day, setDay] = useState(days[0]);
  const [slot, setSlot] = useState<string | null>(null);
  const taken = LABELS.filter((_, i) => !isOpen(slotTime(day, HOURS[i])));
  const pickedSlot = slot && !taken.includes(slot) ? slot : null;

  const served = addresses.filter((a) => a.raw && isInServiceArea(a.raw));
  const [pickedAddress, setPickedAddress] = useState<string | null>(null);
  const addressId = pickedAddress ?? (served.find((a) => a.id === address?.id) ?? served[0])?.id ?? null;

  const ready = problem.trim().length >= 5 && !!addressId && !!pickedSlot;

  const submit = () => {
    if (!addressId || !pickedSlot) return;
    send.mutate(
      { subCategoryId: id, addressId, problem: problem.trim(), scheduledAt: slotTime(day, HOURS[LABELS.indexOf(pickedSlot)]) },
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
      ) : (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <View style={[styles.info, { backgroundColor: theme.field }]}>
            <Info size={18} color={theme.fg} strokeWidth={2.2} />
            <Text style={[styles.infoText, { color: theme.fg }]}>
              Visiting charge {money(VISITING_CHARGE)} only. Available in {SERVICE_AREA.city}. Our team picks the right professional for you.
            </Text>
          </View>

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
                <ChoiceCard key={a.id} icon={a.icon} image={a.image} title={`${a.label} · ${a.street}`} note={a.detail} selected={a.id === addressId} onPress={() => setPickedAddress(a.id)} />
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
            <Button label={`Send request · ${money(VISITING_CHARGE)}`} onPress={submit} disabled={!ready} loading={send.isPending} />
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
  add: { height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  addLabel: { fontSize: 14.5, fontWeight: '700' },
});
