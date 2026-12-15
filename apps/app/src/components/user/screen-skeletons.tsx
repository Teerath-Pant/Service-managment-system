// Loading placeholders for customer screens, shaped like each screen's own layout (same paddings and gaps).
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { Bone, Skeleton } from '@/components/shared/ui/skeleton';
import { useTheme } from '@/lib/shared/use-theme';

/** Product page: the photo, then name, price, what's included and the info card on the sheet over it. */
export function ProductDetailSkeleton() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  return (
    <Skeleton style={[styles.screen, { backgroundColor: theme.bg }]}>
      <Bone w="100%" h={Math.round(width * 0.9)} r={0} />
      <View style={[styles.sheet, { backgroundColor: theme.bg }]}>
        <Bone w={80} h={11} />
        <Bone w="85%" h={26} style={styles.title} />
        <Bone w="55%" h={26} style={styles.titleNext} />
        <View style={styles.price}>
          <Bone w={84} h={22} />
          <Bone w={56} h={15} />
        </View>
        <View style={styles.section}>
          <Bone w={130} h={15} style={styles.heading} />
          {[0, 1, 2].map((i) => (
            <View key={i} style={styles.feature}>
              <Bone w={16} h={16} round />
              <Bone w={i === 2 ? '50%' : '75%'} h={13} />
            </View>
          ))}
        </View>
        <Bone w="100%" h={130} r={18} style={styles.section} />
      </View>
    </Skeleton>
  );
}

/** Cart: two item cards, the promo row and the bill. */
export function CartSkeleton() {
  const theme = useTheme();
  return (
    <Skeleton style={styles.cart}>
      {[0, 1].map((i) => (
        <View key={i} style={[styles.item, { backgroundColor: theme.field }]}>
          <Bone w={78} h={78} r={13} inset />
          <View style={styles.itemBody}>
            <Bone w="70%" h={14} inset />
            <Bone w="40%" h={11} inset />
            <View style={styles.itemBottom}>
              <Bone w={64} h={16} inset />
              <Bone w={96} h={34} round inset />
            </View>
          </View>
        </View>
      ))}
      <Bone w="100%" h={56} r={16} />
      <Bone w="100%" h={150} r={18} />
    </Skeleton>
  );
}

/** Rate-a-service page: the service photo and name, then the star card. */
export function ReviewFormSkeleton() {
  const theme = useTheme();
  return (
    <Skeleton style={styles.review}>
      <View style={styles.hero}>
        <Bone w={104} h={104} r={30} />
        <Bone w={200} h={19} style={styles.heroName} />
        <Bone w={140} h={13} />
      </View>
      <View style={[styles.rate, { backgroundColor: theme.field }]}>
        <Bone w={200} h={18} inset />
        <View style={styles.stars}>
          {[0, 1, 2, 3, 4].map((i) => (
            <Bone key={i} w={36} h={36} round inset />
          ))}
        </View>
        <Bone w={110} h={30} round inset />
      </View>
    </Skeleton>
  );
}

/** A support ticket: subject and status, then a few chat bubbles from both sides. */
export function TicketSkeleton() {
  return (
    <Skeleton style={styles.ticket}>
      <View style={styles.ticketHead}>
        <Bone w="70%" h={20} />
        <Bone w="40%" h={13} />
      </View>
      <Bone w="70%" h={64} r={16} style={styles.mine} />
      <Bone w="55%" h={52} r={16} />
      <Bone w="45%" h={44} r={16} style={styles.mine} />
    </Skeleton>
  );
}

/** Search's category grid: three photo tiles to a row with a name under each. */
export function CategoryGridSkeleton({ tileW, count = 6 }: { tileW: number; count?: number }) {
  return (
    <Skeleton style={styles.grid}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.tile, { width: tileW }]}>
          <Bone w={tileW} h={tileW * 0.8} r={16} />
          <Bone w="70%" h={10} />
        </View>
      ))}
    </Skeleton>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  // Product page: the sheet's rounded top overlaps the photo by 24.
  sheet: { marginTop: -24, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingTop: 22 },
  title: { marginTop: 12 },
  titleNext: { marginTop: 6 },
  price: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14 },
  section: { marginTop: 26 },
  heading: { marginBottom: 12 },
  feature: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  // Cart: 16 sides, 16 under the header, 10 between cards.
  cart: { paddingHorizontal: 16, paddingTop: 16, gap: 10 },
  item: { flexDirection: 'row', gap: 12, padding: 10, borderRadius: 18 },
  itemBody: { flex: 1, gap: 8, paddingTop: 2 },
  itemBottom: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 4 },
  // Review page.
  review: { paddingHorizontal: 16, gap: 12 },
  hero: { alignItems: 'center', gap: 8, paddingTop: 6, paddingBottom: 10 },
  heroName: { marginTop: 8 },
  rate: { alignItems: 'center', gap: 14, paddingVertical: 20, borderRadius: 18 },
  stars: { flexDirection: 'row', gap: 10 },
  // Ticket: same padding as the thread.
  ticket: { padding: 16, paddingTop: 4, gap: 10 },
  ticketHead: { gap: 10, marginBottom: 16 },
  mine: { alignSelf: 'flex-end' },
  // Search grid: 10 between tiles.
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { gap: 6, alignItems: 'center' },
});
