import { StyleSheet, View } from 'react-native';

import { Bone, Skeleton } from '@/components/shared/ui/skeleton';
import { PackageRowSkeleton } from '@/components/user/package-row';
import { ServiceCardSkeleton } from '@/components/user/home/service-card';

/** Home below the chips while services load: a shelf of cards, then the start of the service list. */
export function HomeSkeleton() {
  return (
    <Skeleton>
      <View style={styles.head}>
        <Bone w={180} h={20} />
      </View>
      <View style={styles.shelf}>
        <ServiceCardSkeleton />
        <ServiceCardSkeleton />
        <ServiceCardSkeleton />
      </View>
      <View style={styles.head}>
        <Bone w={130} h={20} />
      </View>
      <View style={styles.list}>
        <PackageRowSkeleton />
        <PackageRowSkeleton />
        <PackageRowSkeleton />
        <PackageRowSkeleton />
      </View>
    </Skeleton>
  );
}

// Same spacing as home's band + SectionHead, its shelves and its list.
const styles = StyleSheet.create({
  head: { paddingHorizontal: 16, paddingTop: 46, paddingBottom: 14 },
  shelf: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, overflow: 'hidden' },
  list: { paddingHorizontal: 16, gap: 18 },
});
