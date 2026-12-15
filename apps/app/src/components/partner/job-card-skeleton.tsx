import { StyleSheet, View } from 'react-native';

import { Bone, Skeleton } from '@/components/shared/ui/skeleton';
import { useTheme } from '@/lib/shared/use-theme';

/** The partner's job cards while jobs load: same card, tinted top band, visit lines and status. */
export function JobListSkeleton({ count = 3 }: { count?: number }) {
  const theme = useTheme();
  return (
    <Skeleton style={styles.list}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.card, { backgroundColor: theme.surface }]}>
          <View style={[styles.top, { backgroundColor: theme.iconSoft }]}>
            <View style={styles.flex}>
              <Bone w="70%" h={15} />
              <Bone w="45%" h={11} />
            </View>
            <Bone w={56} h={15} />
          </View>
          <Bone w="55%" h={12} />
          <Bone w="85%" h={12} />
          <Bone w={92} h={24} r={12} style={styles.status} />
        </View>
      ))}
    </Skeleton>
  );
}

// Same box as JobCard (app/partner/(tabs)/index.tsx) and the list's padding and gap.
const styles = StyleSheet.create({
  list: { padding: 16, gap: 12 },
  card: { borderRadius: 18, padding: 14, gap: 10, overflow: 'hidden' },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, margin: -14, marginBottom: 4, paddingHorizontal: 14, paddingVertical: 12 },
  flex: { flex: 1, gap: 7 },
  status: { marginTop: 4 },
});
