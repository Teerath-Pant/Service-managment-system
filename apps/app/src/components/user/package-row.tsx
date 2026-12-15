import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';

import { Cover } from '@/components/shared/ui/cover';
import { Bone } from '@/components/shared/ui/skeleton';
import { useTheme } from '@/lib/shared/use-theme';
import { toService, type Package } from '@/lib/shared/catalog';
import { minutes, money } from '@/lib/shared/format';

/** Full-width package: tap opens its page, where it is booked. */
export function PackageRow({ pkg, from }: { pkg: Package; from?: string }) {
  const theme = useTheme();
  const s = toService(pkg, from);

  return (
    <Pressable
      role="link"
      aria-label={`${s.name}, ${money(s.price)}`}
      onPress={() => router.push({ pathname: '/product-detail/[id]', params: { id: s.id } })}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}
    >
      <Cover art={s.art} alt={s.name} width={88} height={88} style={styles.photo} />
      <View style={styles.body}>
        <Text numberOfLines={2} style={[styles.name, { color: theme.fg }]}>
          {s.name}
        </Text>
        <Text numberOfLines={1} style={[styles.meta, { color: theme.muted }]}>
          {s.from ? `${s.from} · ` : ''}
          {minutes(s.duration)}
        </Text>
        <View style={styles.prices}>
          <Text style={[styles.price, { color: theme.fg }]}>{money(s.price)}</Text>
          {s.mrp ? <Text style={[styles.mrp, { color: theme.muted }]}>{money(s.mrp)}</Text> : null}
        </View>
      </View>
      <ChevronRight size={18} color={theme.faint} strokeWidth={2.4} style={styles.chevron} />
    </Pressable>
  );
}

/** PackageRow while loading: same size, so the list doesn't jump. Use inside a `Skeleton`. */
export function PackageRowSkeleton() {
  return (
    <View style={styles.row}>
      <Bone w={88} h={88} r={14} />
      <View style={[styles.body, styles.ghost]}>
        <View style={styles.ghostTop}>
          <Bone w="80%" h={14} />
          <Bone w="45%" h={11} />
        </View>
        <Bone w={72} h={15} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // No card box: only the photo has a tile, the text sits on the page.
  row: { flexDirection: 'row', gap: 14, paddingVertical: 2 },
  ghost: { paddingVertical: 4, paddingRight: 32 },
  ghostTop: { gap: 8 },
  photo: { borderRadius: 14 },
  body: { flex: 1, justifyContent: 'space-between' },
  name: { fontSize: 15, fontWeight: '700', letterSpacing: -0.2 },
  meta: { fontSize: 12.5, marginTop: 2 },
  prices: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 8 },
  price: { fontSize: 15.5, fontWeight: '700', fontVariant: ['tabular-nums'] },
  mrp: { fontSize: 12.5, textDecorationLine: 'line-through', fontVariant: ['tabular-nums'] },
  chevron: { alignSelf: 'center' },
});
