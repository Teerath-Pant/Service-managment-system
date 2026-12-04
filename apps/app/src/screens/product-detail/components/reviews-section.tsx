import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, FadeInRight, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { BadgeCheck, Star } from 'lucide-react-native';

import { common, tiles } from '@/constants/colors';
import { ratingSplit, type ProReview } from '@/data/reviews';
import { useTheme } from '@/hooks/use-theme';

const AVATAR_TINTS = Object.values(tiles);

type Props = { rating: number; count: string; reviews: ProReview[] };

/** Average, a bar per star level that fills in, and a swipeable row of review cards. */
export function ReviewsSection({ rating, count, reviews }: Props) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const split = ratingSplit(rating);
  const cardW = Math.min(300, width * 0.78);

  return (
    <View>
      <Text style={[styles.heading, { color: theme.fg }]}>Reviews</Text>
      <View style={[styles.summary, { backgroundColor: theme.surface, borderColor: theme.line }]}>
        <View style={styles.score}>
          <Text style={[styles.big, { color: theme.fg }]}>{rating.toFixed(1)}</Text>
          <Stars value={Math.round(rating)} size={13} />
          <Text style={[styles.count, { color: theme.muted }]}>{count} ratings</Text>
        </View>
        <View style={styles.bars}>
          {split.map((pct, i) => (
            <View key={i} style={styles.barRow}>
              <Text style={[styles.barLabel, { color: theme.muted }]}>{5 - i}</Text>
              <Star size={10} color={theme.muted} fill={theme.muted} />
              <Bar pct={pct} delay={150 + i * 90} />
              <Text style={[styles.barPct, { color: theme.muted }]}>{pct}%</Text>
            </View>
          ))}
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={cardW + 12}
        decelerationRate="fast"
        contentContainerStyle={styles.cards}
        style={styles.cardsScroll}
      >
        {reviews.map((r, i) => (
          <Animated.View
            key={r.id}
            entering={FadeInRight.delay(200 + i * 70).duration(380)}
            style={[styles.card, { width: cardW, backgroundColor: theme.surface, borderColor: theme.line }]}
          >
            <View style={styles.who}>
              <View style={[styles.avatar, { backgroundColor: AVATAR_TINTS[i % AVATAR_TINTS.length].bg }]}>
                <Text style={[styles.initial, { color: AVATAR_TINTS[i % AVATAR_TINTS.length].ink }]}>{r.name[0]}</Text>
              </View>
              <View style={styles.flex}>
                <View style={styles.nameRow}>
                  <Text style={[styles.name, { color: theme.fg }]}>{r.name}</Text>
                  <BadgeCheck size={13} color={theme.verified} strokeWidth={2.4} aria-label="Verified booking" />
                </View>
                <Text style={[styles.when, { color: theme.muted }]}>{r.when}</Text>
              </View>
              <Stars value={r.rating} size={12} />
            </View>
            <Text numberOfLines={4} style={[styles.text, { color: theme.fg }]}>
              {r.text}
            </Text>
            <View style={[styles.service, { backgroundColor: theme.field }]}>
              <Text numberOfLines={1} style={[styles.serviceText, { color: theme.muted }]}>
                {r.service}
              </Text>
            </View>
          </Animated.View>
        ))}
      </ScrollView>
    </View>
  );
}

function Stars({ value, size }: { value: number; size: number }) {
  const theme = useTheme();
  return (
    <View style={styles.stars} aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} color={n <= value ? common.star : theme.track} fill={n <= value ? common.star : theme.track} />
      ))}
    </View>
  );
}

/** Track with a fill that grows from the left, once, after `delay`. */
function Bar({ pct, delay }: { pct: number; delay: number }) {
  const theme = useTheme();
  const p = useSharedValue(0);
  useEffect(() => {
    p.set(withDelay(delay, withTiming(pct / 100, { duration: 700, easing: Easing.out(Easing.cubic) })));
  }, [pct, delay, p]);
  const fill = useAnimatedStyle(() => ({ transform: [{ scaleX: p.get() }] }));
  return (
    <View style={[styles.track, { backgroundColor: theme.field }]}>
      <Animated.View style={[styles.fill, { backgroundColor: common.star }, fill]} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  heading: { fontSize: 17, fontWeight: '800', letterSpacing: -0.3, marginBottom: 12 },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 18, borderRadius: 18, borderWidth: 1, padding: 16 },
  score: { alignItems: 'center', gap: 4 },
  big: { fontSize: 38, fontWeight: '800', letterSpacing: -1.5, fontVariant: ['tabular-nums'] },
  count: { fontSize: 12, marginTop: 2 },
  bars: { flex: 1, gap: 5 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  barLabel: { width: 8, fontSize: 11.5, fontWeight: '600', textAlign: 'right' },
  track: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, transformOrigin: 'left', borderRadius: 3 },
  barPct: { width: 30, fontSize: 11, textAlign: 'right', fontVariant: ['tabular-nums'] },
  cardsScroll: { marginHorizontal: -20, marginTop: 12 },
  cards: { paddingHorizontal: 20, gap: 12 },
  card: { borderRadius: 18, borderWidth: 1, padding: 14 },
  who: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  initial: { fontSize: 15, fontWeight: '800' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  name: { fontSize: 14, fontWeight: '700' },
  when: { fontSize: 12, marginTop: 1 },
  stars: { flexDirection: 'row', gap: 1 },
  text: { fontSize: 14, lineHeight: 20, marginTop: 10, minHeight: 60 },
  service: { alignSelf: 'flex-start', marginTop: 10, height: 24, paddingHorizontal: 9, borderRadius: 12, justifyContent: 'center', maxWidth: '100%' },
  serviceText: { fontSize: 11.5, fontWeight: '600' },
});
