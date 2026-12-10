import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { Star } from 'lucide-react-native';

import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { common } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';
import { useMyPartner, usePartnerReviews } from '@/lib/partner';
import { shortDate } from '@/lib/shared/format';

/** What customers said (reviews.listForPartner). */
export default function PartnerReviewsScreen() {
  const theme = useTheme();
  const me = useMyPartner().data;
  const reviews = usePartnerReviews(me?.id);

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Customer reviews" />
      {reviews.isPending ? (
        <ActivityIndicator style={styles.loading} color={theme.muted} />
      ) : (
        <FlatList
          data={reviews.data?.items ?? []}
          keyExtractor={(r) => r.id}
          contentContainerStyle={styles.content}
          ListEmptyComponent={<Text style={[styles.note, { color: theme.muted }]}>No reviews yet. They show up after customers rate a finished job.</Text>}
          renderItem={({ item: r }) => (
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
