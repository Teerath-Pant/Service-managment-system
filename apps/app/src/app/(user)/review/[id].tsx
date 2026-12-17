import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { toast } from 'sonner-native';
import { Check } from 'lucide-react-native';

import { BottomBar } from '@/components/shared/ui/bottom-bar';
import { Button } from '@/components/shared/ui/button';
import { Cover } from '@/components/shared/ui/cover';
import { FormScrollView } from '@/components/shared/ui/form-scroll-view';
import { ScreenHeader, goBack } from '@/components/shared/ui/screen-header';
import { Tap } from '@/components/shared/ui/tap';
import { TextField } from '@/components/shared/ui/text-field';
import { common } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';
import { cachedBooking, useCreateReview, useMyBooking } from '@/lib/shared/bookings';
import { artFor } from '@/lib/shared/catalog';
import { StarRating } from '@/components/user/review/star-rating';
import { ReviewFormSkeleton } from '@/components/user/screen-skeletons';

const WORDS = ['', 'Terrible', 'Not great', 'Okay', 'Good', 'Excellent'];
const PRAISE = ['On time', 'Polite', 'Neat and clean', 'Skilled', 'Great value', 'Brought all tools'];
const ISSUES = ['Late', 'Rushed the job', 'Left a mess', 'Rude', 'Overcharged', 'Work not finished'];

/** Rate a completed booking once: stars, quick tags and a comment. */
export default function ReviewScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  // `rating`: the star already tapped in the feedback prompt or the bookings list.
  const { id, rating: picked } = useLocalSearchParams<{ id: string; rating?: string }>();
  const booking = useMyBooking(id);
  // The package photo comes with the bookings list (already loaded by the list or the feedback prompt).
  const cover = cachedBooking(id)?.coverImage;
  const create = useCreateReview();
  const [rating, setRating] = useState(() => Math.min(5, Math.max(0, Number(picked) || 0)));
  const [tags, setTags] = useState<string[]>([]);
  const [text, setText] = useState('');
  const b = booking.data;

  if (booking.isError || (b && (b.status !== 'completed' || b.hasReview))) return <Redirect href="/bookings" />;
  if (!b) {
    return (
      <View style={[styles.screen, { backgroundColor: theme.bg }]}>
        <ScreenHeader title="Rate service" />
        <ReviewFormSkeleton />
      </View>
    );
  }

  const [first, ...rest] = b.items;
  const name = `${first?.packageName ?? 'Your service'}${rest.length ? ` + ${rest.length} more` : ''}`;
  const done = new Date(b.scheduledAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const options = rating >= 4 ? PRAISE : ISSUES;
  // Colour of the rating word and the picked tags: green for good, amber for okay, red for bad.
  const tone = rating >= 4 ? { fg: theme.good, bg: theme.goodSoft } : rating === 3 ? { fg: theme.warn, bg: theme.warnSoft } : { fg: theme.danger, bg: theme.dangerSoft };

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
    // Padding on both platforms (the app draws edge to edge, so Android doesn't resize for the keyboard by itself).
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { backgroundColor: theme.bg }]}>
      {/* Warm star-coloured wash behind the service, fading into the page. */}
      <LinearGradient colors={[theme.warnSoft, theme.bg]} style={[styles.wash, { height: insets.top + 320 }]} pointerEvents="none" />
      <ScreenHeader title="Rate service" />

      {/* Scrolls the comment box clear of the keyboard when it's focused. */}
      <FormScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Animated.View entering={ZoomIn.springify().damping(13).stiffness(170)}>
            <View style={[styles.photoRing, { backgroundColor: theme.surface }]}>
              <Cover art={artFor(first?.packageName ?? '', cover)} alt="" width={96} height={96} iconSize={38} style={styles.photo} />
            </View>
          </Animated.View>
          <Animated.Text entering={FadeInDown.delay(120).duration(380)} numberOfLines={2} style={[styles.name, { color: theme.fg }]}>
            {name}
          </Animated.Text>
          <Animated.Text entering={FadeInDown.delay(180).duration(380)} style={[styles.meta, { color: theme.muted }]}>
            {b.partner?.name ? `by ${b.partner.name} · ` : ''}Completed {done}
          </Animated.Text>
        </View>

        <Animated.View entering={FadeInDown.delay(240).duration(400)} style={[styles.card, styles.rateCard, { backgroundColor: theme.field }]}>
          <Text style={[styles.ask, { color: theme.fg }]}>How was the service?</Text>
          <StarRating value={rating} onChange={rate} />
          {rating ? (
            <Animated.View key={rating} entering={ZoomIn.duration(200)} style={[styles.word, { backgroundColor: tone.bg }]}>
              <Text style={[styles.wordText, { color: tone.fg }]}>{WORDS[rating]}</Text>
            </Animated.View>
          ) : (
            <Text style={[styles.hint, { color: theme.muted }]}>Tap a star to rate</Text>
          )}
        </Animated.View>

        {rating ? (
          <Animated.View entering={FadeInDown.duration(300)} style={[styles.card, { backgroundColor: theme.field }]}>
            <Text style={[styles.kicker, { color: theme.muted }]}>{rating >= 4 ? 'WHAT WENT WELL?' : 'WHAT WENT WRONG?'}</Text>
            <View style={styles.tags}>
              {options.map((t) => {
                const on = tags.includes(t);
                return (
                  <Tap key={t} label={t} onPress={() => toggle(t)}>
                    <View aria-checked={on} style={[styles.tag, { backgroundColor: on ? tone.fg : theme.surface }]}>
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
            <View style={styles.comment}>
              <TextField label="Anything else? (optional)" placeholder="Tell us more" value={text} onChangeText={setText} multiline maxLength={300} />
            </View>
          </Animated.View>
        ) : null}
        <Animated.Text entering={FadeIn.delay(300)} style={[styles.footnote, { color: theme.faint }]}>
          Your review helps other customers and the professional.
        </Animated.Text>
      </FormScrollView>

      <BottomBar>
        <View style={styles.flex}>
          <Button label="Submit review" onPress={submit} disabled={!rating || create.isPending} loading={create.isPending} />
        </View>
      </BottomBar>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  wash: { position: 'absolute', top: 0, left: 0, right: 0 },
  content: { paddingHorizontal: 16, paddingBottom: 24, gap: 12 },
  hero: { alignItems: 'center', paddingTop: 6, paddingBottom: 10 },
  photoRing: {
    padding: 4,
    borderRadius: 30,
    shadowColor: common.shadow,
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  photo: { borderRadius: 26 },
  name: { fontSize: 19, fontWeight: '800', letterSpacing: -0.4, marginTop: 14, textAlign: 'center', maxWidth: 300 },
  meta: { fontSize: 13.5, marginTop: 4 },
  card: { borderRadius: 18, padding: 16 },
  rateCard: { alignItems: 'center', gap: 14, paddingVertical: 20 },
  ask: { fontSize: 18, fontWeight: '800', letterSpacing: -0.4 },
  word: { height: 30, paddingHorizontal: 14, borderRadius: 15, justifyContent: 'center' },
  wordText: { fontSize: 14, fontWeight: '800' },
  hint: { fontSize: 13.5, height: 30, lineHeight: 30 },
  kicker: { fontSize: 11.5, fontWeight: '700', letterSpacing: 0.8, marginBottom: 12 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { height: 36, paddingHorizontal: 14, borderRadius: 18, flexDirection: 'row', alignItems: 'center', gap: 5 },
  tagText: { fontSize: 13.5, fontWeight: '600' },
  comment: { marginTop: 16 },
  footnote: { fontSize: 12.5, textAlign: 'center', marginTop: 4 },
});
