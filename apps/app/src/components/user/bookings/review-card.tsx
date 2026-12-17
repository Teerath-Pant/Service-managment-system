import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Star } from 'lucide-react-native';

import { common } from '@/constants/colors';
import { shortDate } from '@/lib/shared/format';
import { useTheme } from '@/lib/shared/use-theme';

const WORD = ['', 'Poor', 'Below average', 'Good', 'Very good', 'Excellent'];

/** The rating and review the customer left for this booking. */
export function ReviewCard({ rating, review, createdAt }: { rating: number; review: string | null; createdAt: Date }) {
  const theme = useTheme();
  return (
    <Animated.View entering={FadeInDown.duration(350)}>
      <Text style={[styles.kicker, { color: theme.muted }]}>YOUR REVIEW</Text>
      <View style={[styles.card, { backgroundColor: theme.surface }]}>
        <View style={styles.top}>
          <View style={styles.stars} aria-label={`${rating} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Star key={n} size={18} color={n <= rating ? common.star : theme.track} fill={n <= rating ? common.star : 'transparent'} strokeWidth={1.6} />
            ))}
          </View>
          <Text style={[styles.word, { color: theme.fg }]}>{WORD[rating] ?? ''}</Text>
        </View>
        {review ? <Text style={[styles.text, { color: theme.fg }]}>{review}</Text> : null}
        <Text style={[styles.date, { color: theme.muted }]}>Rated {shortDate(new Date(createdAt).getTime())}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  kicker: { fontSize: 12, fontWeight: '800', letterSpacing: 1.2, marginBottom: 8 },
  card: { borderRadius: 18, padding: 14, gap: 8 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stars: { flexDirection: 'row', gap: 3 },
  word: { fontSize: 14, fontWeight: '700' },
  text: { fontSize: 14.5, lineHeight: 21 },
  date: { fontSize: 12.5 },
});
