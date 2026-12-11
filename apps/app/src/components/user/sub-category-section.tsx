import { StyleSheet, View } from 'react-native';

import { PackageRow } from '@/components/user/package-row';
import { SectionHead } from '@/components/shared/ui/section-head';
import { usePackages, type SubCategory } from '@/lib/shared/catalog';

/** One sub-category and its packages; a package is booked from its own page. */
export function SubCategorySection({ sub }: { sub: SubCategory }) {
  const packages = usePackages({ subCategoryId: sub.id });
  return (
    <View>
      <SectionHead title={sub.name} note={packages.isPending ? undefined : `${packages.data.length}`} />
      <View style={styles.list}>
        {packages.data.map((p) => (
          <PackageRow key={p.id} pkg={p} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, gap: 18 },
});
