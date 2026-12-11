import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Star } from 'lucide-react-native';

import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { Tap } from '@/components/shared/ui/tap';
import { common } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';
import { useMyReviews } from '@/lib/shared/bookings';
import { shortDate } from '@/lib/shared/format';

/** Reviews this customer has written (reviews.getMyReviews); each opens its booking. */
export default function MyReviewsScreen() {
  const theme = useTheme();
  const reviews = useMyReviews();

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Your reviews" />
      {reviews.isPending ? (
        <ActivityIndicator style={styles.loading} color={theme.muted} />
      ) : (
        <FlatList
          data={reviews.data?.items ?? []}
          keyExtractor={(r) => r.id}
          contentContainerStyle={styles.content}
          ListEmptyComponent={<Text style={[styles.note, { color: theme.muted }]}>You haven’t rated a service yet. Rate one from a completed booking.</Text>}
          renderItem={({ item: r }) => (
            <Tap label={`${r.rating} stars review`} role="link" onPress={() => router.push({ pathname: '/booking/[id]', params: { id: r.bookingId } })} to={0.98}>
              <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
                <View style={styles.row}>
                  <View style={styles.stars} aria-label={`${r.rating} out of 5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} size={15} color={n <= r.rating ? common.star : theme.track} fill={n <= r.rating ? common.star : 'transparent'} strokeWidth={1.6} />
                    ))}
                  </View>
                  <Text style={[styles.note, { color: theme.muted }]}>{shortDate(new Date(r.createdAt).getTime())}</Text>
                </View>
                {r.review ? <Text style={[styles.text, { color: theme.fg }]}>{r.review}</Text> : null}
              </View>
            </Tap>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  loading: { marginTop: 40 },
  content: { padding: 16, paddingTop: 4, gap: 10 },
  card: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stars: { flexDirection: 'row', gap: 3 },
  note: { fontSize: 13, lineHeight: 18 },
  text: { fontSize: 14.5, lineHeight: 20 },
});
