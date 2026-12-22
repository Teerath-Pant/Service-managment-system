// Loading placeholders for whole screens, shaped like each screen's own layout (same paddings and gaps).
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Bone, Skeleton } from '@/components/shared/ui/skeleton';
import { useTheme } from '@/lib/shared/use-theme';

/** A grey `field` card holding inset bones. */
function FieldCard({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const theme = useTheme();
  return <View style={[styles.card, { backgroundColor: theme.field }, style]}>{children}</View>;
}

/**
 * A booking (customer) or job (partner) page: number and status, then the timeline, the services,
 * visit time and address, and the bill. `person` adds the partner's customer card on top.
 */
export function DetailSkeleton({ person, style }: { person?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <Skeleton style={[styles.detail, style]}>
      <View style={styles.head}>
        <View style={styles.flex}>
          <Bone w={140} h={20} />
          <Bone w={100} h={12} style={styles.below} />
        </View>
        <Bone w={96} h={26} round />
      </View>
      {person ? (
        <FieldCard style={styles.person}>
          <Bone w={46} h={46} round inset />
          <View style={[styles.flex, styles.lines]}>
            <Bone w="70%" h={15} inset />
            <Bone w="45%" h={12} inset />
          </View>
          <Bone w={42} h={42} round inset />
          <Bone w={42} h={42} round inset />
        </FieldCard>
      ) : null}
      <Bone w="100%" h={150} r={18} />
      <FieldCard style={styles.lines}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={styles.split}>
            <Bone w="55%" h={13} inset />
            <Bone w={56} h={13} inset />
          </View>
        ))}
      </FieldCard>
      <FieldCard style={styles.lines}>
        {[0, 1].map((i) => (
          <View key={i} style={styles.info}>
            <Bone w={34} h={34} round inset />
            <View style={[styles.flex, styles.lines]}>
              <Bone w="65%" h={14} inset />
              <Bone w="40%" h={11} inset />
            </View>
          </View>
        ))}
      </FieldCard>
      <Bone w="100%" h={120} r={18} />
    </Skeleton>
  );
}

/**
 * Rows of a list: an optional round icon (`lead` px), a title and a note, and an optional amount on the right.
 * Used by notifications and wallet histories.
 */
export function RowListSkeleton({ count = 6, lead = 38, trailing, rowStyle, style }: { count?: number; lead?: number; trailing?: boolean; rowStyle?: StyleProp<ViewStyle>; style?: StyleProp<ViewStyle> }) {
  return (
    <Skeleton style={style}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.row, rowStyle]}>
          {lead ? <Bone w={lead} h={lead} round /> : null}
          <View style={[styles.flex, styles.lines]}>
            <Bone w="60%" h={14} />
            <Bone w="85%" h={11} />
          </View>
          {trailing ? <Bone w={56} h={14} /> : null}
        </View>
      ))}
    </Skeleton>
  );
}

/** Review cards: five stars and a date, then a couple of lines of text. */
export function ReviewListSkeleton({ count = 4 }: { count?: number }) {
  const theme = useTheme();
  return (
    <Skeleton style={styles.reviews}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.review, { backgroundColor: theme.surface, borderColor: theme.line }]}>
          <View style={styles.split}>
            <View style={styles.stars}>
              {[0, 1, 2, 3, 4].map((s) => (
                <Bone key={s} w={15} h={15} r={4} />
              ))}
            </View>
            <Bone w={70} h={11} />
          </View>
          <Bone w="100%" h={12} />
          <Bone w="70%" h={12} />
        </View>
      ))}
    </Skeleton>
  );
}

/** A form: a wide button on top, a row of choice chips, then labelled fields. */
export function FormSkeleton({ fields = 4 }: { fields?: number }) {
  return (
    <Skeleton style={styles.form}>
      <Bone w="100%" h={64} r={16} />
      <View style={styles.lines}>
        <Bone w={60} h={11} />
        <View style={styles.chips}>
          <Bone w={84} h={36} round />
          <Bone w={84} h={36} round />
          <Bone w={84} h={36} round />
        </View>
      </View>
      {Array.from({ length: fields }, (_, i) => (
        <View key={i} style={styles.lines}>
          <Bone w={90} h={11} />
          <Bone w="100%" h={54} r={14} />
        </View>
      ))}
    </Skeleton>
  );
}

/** Cards in a column, each with a title, a note and a small control on the right: bank accounts, documents, services. */
export function CardListSkeleton({ count = 3 }: { count?: number }) {
  const theme = useTheme();
  return (
    <Skeleton style={styles.cardList}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.listCard, { backgroundColor: theme.surface, borderColor: theme.line }]}>
          <View style={[styles.flex, styles.lines]}>
            <Bone w="55%" h={15} />
            <Bone w="80%" h={12} />
          </View>
          <Bone w={44} h={24} round />
        </View>
      ))}
    </Skeleton>
  );
}

/** Labelled fields one under the other: personal details. */
export function FieldsSkeleton({ fields = 5 }: { fields?: number }) {
  return (
    <Skeleton style={styles.form}>
      {Array.from({ length: fields }, (_, i) => (
        <View key={i} style={styles.lines}>
          <Bone w={90} h={11} />
          <Bone w="100%" h={54} r={14} />
        </View>
      ))}
    </Skeleton>
  );
}

/** A map, a row of radius chips and a note: the service area page. */
export function MapFormSkeleton() {
  return (
    <Skeleton style={styles.form}>
      <Bone w="100%" h={280} r={18} />
      <View style={styles.lines}>
        <Bone w={110} h={11} />
        <View style={styles.chips}>
          {[0, 1, 2, 3].map((i) => (
            <Bone key={i} w={64} h={36} round />
          ))}
        </View>
      </View>
      <Bone w="100%" h={44} r={14} />
    </Skeleton>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  below: { marginTop: 7 },
  lines: { gap: 8 },
  card: { padding: 14, borderRadius: 18, gap: 12 },
  // Booking and job pages: 16 side padding, 10 between cards.
  detail: { paddingHorizontal: 16, gap: 10 },
  head: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 12 },
  person: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  split: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  info: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  // Review screens: 16 padding (4 on top), 10 between cards.
  reviews: { padding: 16, paddingTop: 4, gap: 10 },
  review: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 8 },
  stars: { flexDirection: 'row', gap: 3 },
  // Address form: 16 padding, 16 between groups.
  form: { padding: 16, gap: 16 },
  chips: { flexDirection: 'row', gap: 8 },
  // Bank, document and service cards: 16 padding (4 on top), 12 between cards.
  cardList: { padding: 16, paddingTop: 4, gap: 12 },
  listCard: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 18, borderWidth: 1, padding: 14 },
});
