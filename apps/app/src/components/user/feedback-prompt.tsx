import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';

import { BottomSheet } from '@/components/shared/ui/bottom-sheet';
import { Button } from '@/components/shared/ui/button';
import { StarRating } from '@/components/user/review/star-rating';
import { FEEDBACK_DISMISSED_KEY } from '@/constants/app';
import { useAppStore } from '@/lib/shared/app-store';
import { usePastBookings } from '@/lib/shared/bookings';
import { useTheme } from '@/lib/shared/use-theme';

const readDismissed = (): string[] => {
  try {
    const value: unknown = JSON.parse(SecureStore.getItem(FEEDBACK_DISMISSED_KEY) ?? '[]');
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
};

/**
 * Like the web: once the partner marks a booking completed, a sheet asks for a rating by itself.
 * Tapping a star opens the review screen with that star picked. "Later" hides it for that booking;
 * the booking page still has "Rate service".
 */
export function FeedbackPrompt() {
  const theme = useTheme();
  const { user } = useAppStore();
  // The latest completed bookings (first page); a just-finished job is among them.
  const bookings = usePastBookings('completed', !!user).data?.items ?? [];
  const [dismissed, setDismissed] = useState(readDismissed);
  const booking = user ? bookings.find((b) => b.status === 'completed' && !b.hasReview && !dismissed.includes(b.id)) : undefined;
  // Keeps the text on screen while the sheet slides away after `booking` is gone.
  const [shown, setShown] = useState(booking);
  if (booking && booking.id !== shown?.id) setShown(booking);

  const dismiss = () => {
    if (!booking) return;
    // ponytail: keeps the last 50 ids, well under SecureStore's 2 KB value limit.
    const next = [...dismissed, booking.id].slice(-50);
    SecureStore.setItem(FEEDBACK_DISMISSED_KEY, JSON.stringify(next));
    setDismissed(next);
  };
  const rate = (rating: number) => {
    if (!booking) return;
    const id = booking.id;
    dismiss();
    router.push({ pathname: '/review/[id]', params: { id, rating: String(rating) } });
  };

  return (
    <BottomSheet open={!!booking} onClose={dismiss} title="Your service is complete">
      <Text style={[styles.note, { color: theme.muted }]}>
        {shown?.serviceName ?? 'Booking'} · #{shown?.bookingNumber}. Your rating helps us keep good professionals on top.
      </Text>
      <View style={styles.stars}>
        <StarRating value={0} onChange={rate} />
      </View>
      <Button label="Later" variant="outline" onPress={dismiss} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  note: { fontSize: 14.5, lineHeight: 21, paddingHorizontal: 4 },
  stars: { paddingVertical: 14 },
});
