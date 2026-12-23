import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';

import { Cover } from '@/components/shared/ui/cover';
import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { Bone, Skeleton } from '@/components/shared/ui/skeleton';
import { Tap } from '@/components/shared/ui/tap';
import { artFor, useAllSubCategories, useCategories, usePackages } from '@/lib/shared/catalog';
import { useMyServices } from '@/lib/partner';
import { useTheme } from '@/lib/shared/use-theme';

const GAP = 12;
const PAD = 16;

/** Every service group (Home deep cleaning, Quick home help…) as a tile; a tap opens its services. */
export default function ServicesScreen() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const categories = useCategories();
  const subs = useAllSubCategories();
  const packages = usePackages();
  const mine = useMyServices();
  const w = Math.floor((width - PAD * 2 - GAP) / 2);

  // package -> category, then how many of each category's packages this partner offers.
  const catOfSub = new Map(subs.data.map((s) => [s.id, s.categoryId]));
  const catOfPackage = new Map(packages.data.map((p) => [p.id, catOfSub.get(p.subcategoryId)]));
  const on = new Map<string, number>();
  for (const s of mine.data?.items ?? []) {
    const c = catOfPackage.get(s.packageId);
    if (c) on.set(c, (on.get(c) ?? 0) + 1);
  }
  const loading = categories.isPending || subs.isPending || packages.isPending;

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Services you offer" />
      {loading ? (
        <Skeleton style={styles.grid}>
          {Array.from({ length: 6 }, (_, i) => (
            <View key={i} style={{ width: w, gap: 8 }}>
              <Bone w={w} h={w * 0.72} r={18} />
              <Bone w="70%" h={14} />
            </View>
          ))}
        </Skeleton>
      ) : (
        <ScrollView contentContainerStyle={styles.grid} showsVerticalScrollIndicator={false}>
          {categories.data.map((c) => {
            const count = on.get(c.id) ?? 0;
            return (
              <Tap key={c.id} label={c.name} to={0.97} onPress={() => router.push({ pathname: '/partner/services/[id]', params: { id: c.id } })} style={{ width: w }}>
                <Cover art={artFor(c.name, c.image)} alt={c.name} width={w} height={Math.round(w * 0.72)} style={styles.cover} />
                <Text numberOfLines={2} style={[styles.name, { color: theme.fg }]}>
                  {c.name}
                </Text>
                <Text style={[styles.count, { color: count ? theme.good : theme.muted }]}>{count ? `${count} on` : 'Not added'}</Text>
              </Tap>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP, padding: PAD, paddingTop: 8, paddingBottom: 40 },
  cover: { borderRadius: 18 },
  name: { fontSize: 14.5, fontWeight: '700', marginTop: 8, letterSpacing: -0.2 },
  count: { fontSize: 12.5, fontWeight: '500', marginTop: 2 },
});
