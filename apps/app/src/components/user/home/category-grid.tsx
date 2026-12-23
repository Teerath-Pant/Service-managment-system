import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';

import { Cover } from '@/components/shared/ui/cover';
import { Bone, Skeleton } from '@/components/shared/ui/skeleton';
import { Tap } from '@/components/shared/ui/tap';
import { artFor, type Category } from '@/lib/shared/catalog';
import { useTheme } from '@/lib/shared/use-theme';

const PAD = 12;

/** Four to six columns by screen width; every tile is as wide as its column, so nothing needs to scroll. */
function useGrid() {
  const { width } = useWindowDimensions();
  const cols = Math.min(6, Math.max(4, Math.floor(width / 96)));
  const tile = Math.floor((width - PAD * 2) / cols);
  return { tile, photo: Math.min(72, tile - 16) };
}

/** All categories at once, in a grid. A tap opens the category's own page. */
export function CategoryGrid({ categories }: { categories: Category[] }) {
  const theme = useTheme();
  const { tile, photo } = useGrid();
  return (
    <View style={styles.grid} role="list" aria-label="Service categories">
      {categories.map((c) => (
        <Tap key={c.id} label={c.name} to={0.94} onPress={() => router.push({ pathname: '/category/[id]', params: { id: c.id } })} style={{ width: tile }}>
          <View style={styles.cell}>
            <Cover art={artFor(c.name, c.image)} alt="" width={photo} height={photo} iconSize={Math.round(photo * 0.44)} style={{ borderRadius: photo / 2 }} />
            <Text numberOfLines={2} style={[styles.label, { color: theme.fg }]}>
              {c.name}
            </Text>
          </View>
        </Tap>
      ))}
    </View>
  );
}

/** The grid while categories load. */
export function CategoryGridSkeleton() {
  const { tile, photo } = useGrid();
  return (
    <Skeleton style={styles.grid}>
      {Array.from({ length: 8 }, (_, i) => (
        <View key={i} style={[styles.cell, { width: tile }]}>
          <Bone w={photo} h={photo} round />
          <Bone w={Math.round(photo * 0.8)} h={10} />
        </View>
      ))}
    </Skeleton>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: PAD, paddingTop: 22, rowGap: 16 },
  cell: { alignItems: 'center', gap: 6, paddingHorizontal: 2 },
  label: { fontSize: 12.5, lineHeight: 16, fontWeight: '500', letterSpacing: -0.1, textAlign: 'center' },
});
