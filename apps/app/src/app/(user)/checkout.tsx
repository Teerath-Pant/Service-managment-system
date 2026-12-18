import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Wallet } from 'lucide-react-native';

import { billFor } from '@/lib/user/pricing';
import { BillCard } from '@/components/user/bill-card';
import { DayPicker } from '@/components/user/day-picker';
import { SlotPicker } from '@/components/user/slot-picker';
import { TextField } from '@/components/shared/ui/text-field';
import { useTheme } from '@/lib/shared/use-theme';
import { bookingDays, pastSlots, SLOT_HOURS, slotLabel, slotTime, useBookByCart } from '@/lib/shared/bookings';
import { useCoupon } from '@/lib/user/cart';
import { AddressSheet } from '@/components/user/address-sheet';
import { CartSection } from '@/components/user/cart/cart-section';
import { CHECKOUT_BAR_H, CheckoutBar } from '@/components/user/cart/checkout-bar';
import { PageBar } from '@/components/user/cart/page-bar';
import { OrderLines } from '@/components/shared/order-lines';
import { useAppStore } from '@/lib/shared/app-store';
import { dayLabel } from '@/lib/shared/format';

const LABELS = SLOT_HOURS.map(slotLabel);

/**
 * When and notes for the visit, in the cart's style (white blocks on grey); places the booking from the server cart.
 * The address was picked on the cart; the bottom bar shows it with Change, as on the cart.
 */
export default function CheckoutScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ code?: string }>();
  const { user, cartId, cart, cartLines, cartCount, cartTotal, address, setAddressId } = useAppStore();
  const book = useBookByCart();
  const [picking, setPicking] = useState(false);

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
  // No franchise covers the pincode: the server would refuse the booking, so the button picks another address.
  const unserved = !!address?.unserved;
  const ready = !!cartId && !!address && !unserved && !!pickedSlot && !!note;
  const action = !address ? 'Add an address' : unserved ? 'Change address' : !pickedSlot ? 'Pick a time' : !note ? 'Add a note' : 'Place booking';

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
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { backgroundColor: theme.canvas }]}>
      <PageBar title="Checkout" note={`${cartCount} ${cartCount === 1 ? 'service' : 'services'}`} />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: CHECKOUT_BAR_H + insets.bottom + 24 }]}
      >
        <CartSection title="When" note={pickedSlot ? `${dayLabel(day)}, ${pickedSlot}` : `${dayLabel(day)} · pick a time`}>
          <DayPicker days={days} selected={day} onSelect={setDay} disabled={(d) => !open.includes(d)} />
          <SlotPicker slots={LABELS} booked={taken} selected={pickedSlot ?? ''} onSelect={setSlot} />
        </CartSection>

        <CartSection title="Notes for the professional" note="Required, so they come ready" delay={60}>
          <TextField label="Your note" placeholder="e.g. Tap is leaking, pet dog at home, ring the top bell" value={notes} onChangeText={setNotes} multiline maxLength={300} />
        </CartSection>

        <CartSection title="Summary" note={`${cartCount} ${cartCount === 1 ? 'service' : 'services'}`} delay={120}>
          <OrderLines items={cart} />
          <View style={[styles.rule, { backgroundColor: theme.line }]} />
          <BillCard bill={bill} count={cartCount} bare />
        </CartSection>

        {/* ponytail: the backend has no payment API yet, so every booking is paid after the service. */}
        <CartSection title="Payment" delay={180}>
          <View style={styles.pay}>
            <View style={[styles.payIcon, { backgroundColor: theme.goodSoft }]}>
              <Wallet size={18} color={theme.good} strokeWidth={2.1} />
            </View>
            <View style={styles.flex}>
              <Text style={[styles.payTitle, { color: theme.fg }]}>Pay after service</Text>
              <Text style={[styles.payNote, { color: theme.muted }]}>Cash or UPI to the professional once the job is done</Text>
            </View>
          </View>
        </CartSection>

        <Text style={[styles.note, { color: theme.muted }]}>Our team assigns a professional near you.</Text>
      </ScrollView>

      <CheckoutBar
        total={bill.total}
        address={address}
        onAddress={() => (address ? setPicking(true) : router.push('/address-form'))}
        action={action}
        onPress={unserved ? () => setPicking(true) : place}
        disabled={!ready && !unserved}
        loading={book.isPending}
      />
      <AddressSheet
        open={picking}
        selected={address?.id ?? null}
        onClose={() => setPicking(false)}
        onSelect={(id) => {
          setAddressId(id);
          setPicking(false);
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 14, gap: 12 },
  rule: { height: StyleSheet.hairlineWidth },
  pay: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  payIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  payTitle: { fontSize: 14.5, fontWeight: '700' },
  payNote: { fontSize: 12.5, marginTop: 2 },
  note: { fontSize: 12.5, textAlign: 'center', marginTop: 4 },
});
