import { useCallback, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Redirect, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Plus, Truck } from 'lucide-react-native';

import { billFor } from '@/lib/user/pricing';
import { BillCard } from '@/components/user/bill-card';
import { DayPicker } from '@/components/user/day-picker';
import { SlotPicker } from '@/components/user/slot-picker';
import { Button } from '@/components/shared/ui/button';
import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { TextField } from '@/components/shared/ui/text-field';
import { useTheme } from '@/lib/shared/use-theme';
import { bookingDays, pastSlots, SLOT_HOURS, slotLabel, slotTime, useBookByCart } from '@/lib/shared/bookings';
import { useCoupon } from '@/lib/user/cart';
import { ChoiceCard } from '@/components/user/checkout/choice-card';
import { OrderLines } from '@/components/shared/order-lines';
import { useAppStore } from '@/lib/shared/app-store';
import { dayLabel, money } from '@/lib/shared/format';

const LABELS = SLOT_HOURS.map(slotLabel);

/** Where, when and notes for the visit; places the booking from the server cart. */
export default function CheckoutScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ code?: string }>();
  const { user, addresses, cartId, cart, cartLines, cartCount, cartTotal, address, setAddressId } = useAppStore();
  const book = useBookByCart();

  // White status bar icons over the dark header while checkout is on screen.
  useFocusEffect(
    useCallback(() => {
      StatusBar.setStyle('light');
      return () => StatusBar.setStyle('auto');
    }, []),
  );

  const code = params.code || null;
  const coupon = useCoupon(code, cartTotal);
  const bill = billFor(cartLines, coupon.discount);

  // Today's slots run out in the evening, so start on the first day that still has one.
  const days = bookingDays();
  const open = days.filter((d) => pastSlots(d).length < SLOT_HOURS.length);
  const [day, setDay] = useState(open[0] ?? days[1]);
  const taken = pastSlots(day).map(slotLabel);
  const [slot, setSlot] = useState<string | null>(null);
  const pickedSlot = slot && !taken.includes(slot) ? slot : null;
  const [notes, setNotes] = useState(user?.notes ?? '');

  if (cart.length === 0 && !book.isPending) return <Redirect href="/cart" />;

  // A note is required in the app: the professional knows what to expect.
  const note = notes.trim();
  const ready = !!cartId && !!address && !!pickedSlot && !!note;
  const label = !address ? 'Add an address' : !pickedSlot ? 'Pick a time' : !note ? 'Add a note' : `Place booking · ${money(bill.total)}`;

  const place = () => {
    if (!cartId || !address || !pickedSlot || !note) return;
    const hour = SLOT_HOURS[LABELS.indexOf(pickedSlot)];
    book.mutate(
      {
        cartId,
        addressId: address.id,
        scheduledAt: slotTime(day, hour),
        notes: note,
        couponCode: code && coupon.discount ? code : undefined,
      },
      {
        onSuccess: (booking) => {
          router.dismissAll();
          router.push({ pathname: '/booking-confirmed', params: { id: booking.id } });
        },
      },
    );
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Checkout" fill={theme.live} />

      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Section title="Service at" delay={0}>
          {addresses.map((a) => (
            <ChoiceCard key={a.id} icon={a.icon} title={`${a.label} · ${a.street}`} note={a.detail} selected={a.id === address?.id} onPress={() => setAddressId(a.id)} />
          ))}
          <Pressable role="button" onPress={() => router.push('/address-form')} style={({ pressed }) => [styles.add, { opacity: pressed ? 0.55 : 1 }]}>
            <Plus size={17} color={theme.accentInk} strokeWidth={2.6} />
            <Text style={[styles.addLabel, { color: theme.accentInk }]}>{addresses.length ? 'Add another address' : 'Add an address'}</Text>
          </Pressable>
        </Section>

        <Section title={`When · ${dayLabel(day)}${pickedSlot ? `, ${pickedSlot}` : ''}`} delay={60}>
          <DayPicker days={days} selected={day} onSelect={setDay} disabled={(d) => !open.includes(d)} />
          <SlotPicker slots={LABELS} booked={taken} selected={pickedSlot ?? ''} onSelect={setSlot} />
        </Section>

        <Section title="Notes for the professional" delay={120}>
          <TextField label="Required" placeholder="e.g. Tap is leaking, pet dog at home, ring the top bell" value={notes} onChangeText={setNotes} multiline maxLength={300} />
        </Section>

        <Section title={`Summary · ${cartCount} ${cartCount === 1 ? 'service' : 'services'}`} delay={180}>
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
            <OrderLines items={cart} />
          </View>
          <BillCard bill={bill} count={cartCount} />
          {/* ponytail: the backend has no payment API yet, so every booking is paid after the service. */}
          <View style={[styles.card, styles.pay, { backgroundColor: theme.surface, borderColor: theme.line }]}>
            <Truck size={18} color={theme.fg} strokeWidth={2.1} />
            <View style={styles.flex}>
              <Text style={[styles.payTitle, { color: theme.fg }]}>Pay after service</Text>
              <Text style={[styles.payNote, { color: theme.muted }]}>Cash or UPI to the professional once the job is done</Text>
            </View>
          </View>
          <Text style={[styles.note, { color: theme.muted }]}>Our team assigns a professional near you.</Text>
        </Section>
      </ScrollView>

      <View style={[styles.bar, { paddingBottom: insets.bottom + 10, backgroundColor: theme.bg, borderTopColor: theme.line }]}>
        <Button label={label} onPress={place} disabled={!ready} loading={book.isPending} />
      </View>
    </KeyboardAvoidingView>
  );
}

function Section({ title, delay, children }: { title: string; delay: number; children: ReactNode }) {
  const theme = useTheme();
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(360)} style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.fg }]}>{title}</Text>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  // Room under the dark header before the first section.
  content: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 32, gap: 24 },
  section: { gap: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '800', letterSpacing: -0.2, paddingHorizontal: 2 },
  add: { height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  addLabel: { fontSize: 14.5, fontWeight: '700' },
  card: { padding: 14, borderRadius: 18, borderWidth: 1 },
  pay: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  payTitle: { fontSize: 14, fontWeight: '700' },
  payNote: { fontSize: 12.5, marginTop: 2 },
  note: { fontSize: 12.5, textAlign: 'center' },
  bar: { paddingHorizontal: 16, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth },
});
