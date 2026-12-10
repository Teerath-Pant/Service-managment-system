import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';

import { DayPicker } from '@/components/user/day-picker';
import { SlotPicker } from '@/components/user/slot-picker';
import { BottomSheet } from '@/components/shared/ui/bottom-sheet';
import { Button } from '@/components/shared/ui/button';
import { useTheme } from '@/lib/shared/use-theme';
import { bookingDays, pastSlots, SLOT_HOURS, slotLabel, slotTime, useCreateBooking, type BookingDetail } from '@/lib/shared/bookings';

const LABELS = SLOT_HOURS.map(slotLabel);

/** Same services at the same address on a new day (bookings.create, no cart). */
// ponytail: add-ons of the old booking aren't returned by the server, so they are not repeated.
export function BookAgainSheet({ booking: b, open, onClose }: { booking: BookingDetail; open: boolean; onClose: () => void }) {
  const theme = useTheme();
  const create = useCreateBooking();
  const days = bookingDays();
  const openDays = days.filter((d) => pastSlots(d).length < SLOT_HOURS.length);
  const [day, setDay] = useState(openDays[0] ?? days[1]);
  const [slot, setSlot] = useState<string | null>(null);
  const taken = pastSlots(day).map(slotLabel);
  const picked = slot && !taken.includes(slot) ? slot : null;

  const book = () => {
    if (!picked) return;
    create.mutate(
      {
        addressId: b.addressId,
        scheduledAt: slotTime(day, SLOT_HOURS[LABELS.indexOf(picked)]),
        notes: b.notes ?? undefined,
        items: b.items.map((i) => ({ packageId: i.packageId, quantity: i.quantity })),
      },
      {
        onSuccess: (nb) => {
          onClose();
          router.push({ pathname: '/booking-confirmed', params: { id: nb.id } });
        },
      },
    );
  };

  return (
    <BottomSheet open={open} onClose={onClose} title="Book again">
      <Text style={[styles.note, { color: theme.muted }]}>
        {b.items.map((i) => i.packageName).join(', ')} at {b.address.label ?? 'the same address'}.
      </Text>
      <DayPicker days={days} selected={day} onSelect={setDay} disabled={(d) => !openDays.includes(d)} />
      <SlotPicker slots={LABELS} booked={taken} selected={picked ?? ''} onSelect={setSlot} />
      <Button label={picked ? 'Book' : 'Pick a time'} onPress={book} disabled={!picked} loading={create.isPending} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  note: { fontSize: 13.5, lineHeight: 19, paddingHorizontal: 4 },
});
