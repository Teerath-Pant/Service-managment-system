import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { toast } from 'sonner-native';
import { Check, Sparkles } from 'lucide-react-native';

import { BottomBar } from '@/components/shared/ui/bottom-bar';
import { Button } from '@/components/shared/ui/button';
import { Cover } from '@/components/shared/ui/cover';
import { ScreenHeader, goBack } from '@/components/shared/ui/screen-header';
import { Tap } from '@/components/shared/ui/tap';
import { TextField } from '@/components/shared/ui/text-field';
import { tiles } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';
import { useCreateReview, useMyBooking } from '@/lib/shared/bookings';
import { StarRating } from '@/components/user/review/star-rating';

const WORDS = ['', 'Terrible', 'Not great', 'Okay', 'Good', 'Excellent'];
const PRAISE = ['On time', 'Polite', 'Neat and clean', 'Skilled', 'Great value', 'Brought all tools'];
const ISSUES = ['Late', 'Rushed the job', 'Left a mess', 'Rude', 'Overcharged', 'Work not finished'];
const ART = { icon: Sparkles, ...tiles.cleaning };

/** Rate a completed booking once: stars, quick tags and a comment. */
export default function ReviewScreen() {
  const theme = useTheme();
  // `rating`: the star already tapped in the feedback prompt.
  const { id, rating: picked } = useLocalSearchParams<{ id: string; rating?: string }>();
  const booking = useMyBooking(id);
  const create = useCreateReview();
  const [rating, setRating] = useState(() => Math.min(5, Math.max(0, Number(picked) || 0)));
  const [tags, setTags] = useState<string[]>([]);
  const [text, setText] = useState('');
  const b = booking.data;

  if (booking.isError || (b && (b.status !== 'completed' || b.hasReview))) return <Redirect href="/bookings" />;
  if (!b) return <View style={[styles.screen, { backgroundColor: theme.bg }]} />;

  const [first, ...rest] = b.items;
  const options = rating >= 4 ? PRAISE : ISSUES;
  const rate = (n: number) => {
    // Praise and issues are different lists, so keep only tags that still apply.
    if (n >= 4 !== rating >= 4) setTags([]);
    setRating(n);
  };
  const toggle = (t: string) => setTags((list) => (list.includes(t) ? list.filter((x) => x !== t) : [...list, t]));
  const submit = () => {
    // The server keeps one free-text review, so the tags lead it.
    const review = [tags.join(', '), text.trim()].filter(Boolean).join('. ');
    create.mutate(
      { bookingId: b.id, rating, review: review || undefined },
      {
        onSuccess: () => {
          toast.success('Thanks for your review', { description: rating >= 4 ? 'We’ll pass the kind words on.' : 'We’ll look into it and get back to you.' });
          goBack();
        },
      },
    );
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Rate service" />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.card, styles.service, { backgroundColor: theme.surface, borderColor: theme.line }]}>
          <Cover art={ART} alt="" width={52} height={52} iconSize={22} style={styles.tile} />
          <View style={styles.flex}>
            <Text numberOfLines={1} style={[styles.name, { color: theme.fg }]}>
              {first?.packageName}
              {rest.length ? ` + ${rest.length} more` : ''}
            </Text>
            <Text numberOfLines={1} style={[styles.line, { color: theme.muted }]}>
              {b.partner?.name ?? `#${b.bookingNumber}`}
            </Text>
          </View>
        </View>

        <View style={styles.rate}>
          <Text style={[styles.ask, { color: theme.fg }]}>How was the service?</Text>
          <StarRating value={rating} onChange={rate} />
          <Animated.Text key={rating} entering={FadeIn.duration(200)} style={[styles.word, { color: rating ? theme.fg : theme.muted }]}>
            {rating ? WORDS[rating] : 'Tap a star to rate'}
          </Animated.Text>
        </View>

        {rating ? (
          <Animated.View entering={FadeIn.duration(250)} style={styles.more}>
            <Text style={[styles.label, { color: theme.muted }]}>{rating >= 4 ? 'What went well?' : 'What went wrong?'}</Text>
            <View style={styles.tags}>
              {options.map((t) => {
                const on = tags.includes(t);
                return (
                  <Tap key={t} label={t} onPress={() => toggle(t)}>
                    <View aria-checked={on} style={[styles.tag, { backgroundColor: on ? theme.primary : theme.field }]}>
                      {on ? (
                        <Animated.View entering={ZoomIn.duration(160)}>
                          <Check size={13} color={theme.onPrimary} strokeWidth={3.2} />
                        </Animated.View>
                      ) : null}
                      <Text style={[styles.tagText, { color: on ? theme.onPrimary : theme.fg }]}>{t}</Text>
                    </View>
                  </Tap>
                );
              })}
            </View>
            <TextField label="Anything else? (optional)" placeholder="Tell us more" value={text} onChangeText={setText} multiline maxLength={300} />
          </Animated.View>
        ) : null}
      </ScrollView>

      <BottomBar>
        <View style={styles.flex}>
          <Button label="Submit review" onPress={submit} disabled={!rating || create.isPending} />
        </View>
      </BottomBar>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  content: { padding: 16, paddingTop: 4, gap: 22 },
  card: { borderRadius: 18, borderWidth: 1, padding: 12 },
  service: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tile: { borderRadius: 14 },
  name: { fontSize: 15, fontWeight: '700' },
  line: { fontSize: 12.5, marginTop: 3 },
  rate: { alignItems: 'center', gap: 14 },
  ask: { fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  word: { fontSize: 15, fontWeight: '700' },
  more: { gap: 14 },
  label: { fontSize: 13, fontWeight: '600' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: -4 },
  tag: { height: 36, paddingHorizontal: 14, borderRadius: 18, flexDirection: 'row', alignItems: 'center', gap: 5 },
  tagText: { fontSize: 13.5, fontWeight: '600' },
});
