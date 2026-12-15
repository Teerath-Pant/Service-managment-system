import { StyleSheet, View } from 'react-native';

import { PackageRow, PackageRowSkeleton } from '@/components/user/package-row';
import { SectionHead } from '@/components/shared/ui/section-head';
import { Bone, Skeleton } from '@/components/shared/ui/skeleton';
import { usePackages, type SubCategory } from '@/lib/shared/catalog';

/** One sub-category and its packages; a package is booked from its own page. */
export function SubCategorySection({ sub }: { sub: SubCategory }) {
  const packages = usePackages({ subCategoryId: sub.id });
  return (
    <View>
      <SectionHead title={sub.name} note={packages.isPending ? undefined : `${packages.data.length}`} />
      {packages.isPending ? (
        <Skeleton style={styles.list}>
          <PackageRowSkeleton />
          <PackageRowSkeleton />
        </Skeleton>
      ) : (
        <View style={styles.list}>
          {packages.data.map((p) => (
            <PackageRow key={p.id} pkg={p} />
          ))}
        </View>
      )}
    </View>
  );
}

/** Sub-category sections while the sub-categories themselves load. */
export function SubCategorySkeleton({ sections = 2 }: { sections?: number }) {
  return (
    <Skeleton>
      {Array.from({ length: sections }, (_, i) => (
        <View key={i}>
          <View style={styles.head}>
            <Bone w={160} h={20} />
          </View>
          <View style={styles.list}>
            <PackageRowSkeleton />
            <PackageRowSkeleton />
          </View>
        </View>
      ))}
    </Skeleton>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, gap: 18 },
  // Same spacing as SectionHead.
  head: { paddingHorizontal: 16, paddingTop: 22, paddingBottom: 14 },
});
