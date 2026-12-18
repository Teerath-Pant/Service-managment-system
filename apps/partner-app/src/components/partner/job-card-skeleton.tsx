import { StyleSheet, View } from 'react-native';

import { Bone, Skeleton } from '@/components/shared/ui/skeleton';
import { useTheme } from '@/lib/shared/use-theme';

/** The partner's job cards while jobs load: same card, icon tile, details panel and status. */
export function JobListSkeleton({ count = 3 }: { count?: number }) {
  const theme = useTheme();
  return (
    <Skeleton style={styles.list}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
          <View style={styles.row}>
            <Bone w={46} h={46} r={14} />
            <View style={styles.flex}>
              <Bone w="70%" h={15} />
              <Bone w="45%" h={11} />
            </View>
            <Bone w={56} h={15} />
          </View>
          <Bone w="100%" h={68} r={14} />
          <Bone w={92} h={26} r={13} />
        </View>
      ))}
    </Skeleton>
  );
}

// Same box as JobCard (app/partner/(tabs)/index.tsx) and the list's padding and gap.
const styles = StyleSheet.create({
  list: { padding: 16, gap: 14 },
  card: { borderRadius: 22, padding: 14, gap: 12, borderWidth: StyleSheet.hairlineWidth },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1, gap: 7 },
});
