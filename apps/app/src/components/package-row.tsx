import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { router } from 'expo-router';
import { Plus } from 'lucide-react-native';

import { Cover } from '@/components/ui/cover';
import { pop } from '@/constants/motion';
import { useTheme } from '@/hooks/use-theme';
import { toService, type Package } from '@/lib/catalog';
import { useAppStore } from '@/store/app-store';
import { minutes, money } from '@/utils/format';

/** Full-width package: tap opens its page, Add puts it in the cart. */
export function PackageRow({ pkg, from }: { pkg: Package; from?: string }) {
  const theme = useTheme();
  const { qtyInCart, addToCart } = useAppStore();
  const s = toService(pkg, from);
  const qty = qtyInCart(s.id);
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const ink = qty ? theme.onAccent : theme.accentInk;

  return (
    <Pressable
      role="link"
      aria-label={`${s.name}, ${money(s.price)}`}
      onPress={() => router.push({ pathname: '/product-detail/[id]', params: { id: s.id } })}
      style={({ pressed }) => [styles.row, { backgroundColor: theme.surface, borderColor: theme.line, opacity: pressed ? 0.8 : 1 }]}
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
        <View style={styles.foot}>
          <View style={styles.prices}>
            <Text style={[styles.price, { color: theme.fg }]}>{money(s.price)}</Text>
            {s.mrp ? <Text style={[styles.mrp, { color: theme.muted }]}>{money(s.mrp)}</Text> : null}
          </View>
          <Pressable
            role="button"
            aria-label={qty ? `Add another ${s.name}, ${qty} in cart` : `Add ${s.name} to cart`}
            hitSlop={8}
            onPress={() => {
              scale.set(pop(1.18));
              addToCart({ id: s.id, name: s.name, price: s.price, detail: s.from || undefined, art: s.art });
            }}
          >
            <Animated.View style={[styles.add, { backgroundColor: qty ? theme.accent : theme.accentSoft }, style]}>
              <Plus size={14} color={ink} strokeWidth={3} />
              <Animated.Text key={qty} entering={FadeInDown.duration(180)} style={[styles.addLabel, { color: ink }]}>
                {qty || 'Add'}
              </Animated.Text>
            </Animated.View>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, padding: 10, borderRadius: 18, borderWidth: 1 },
  photo: { borderRadius: 12 },
  body: { flex: 1, justifyContent: 'space-between' },
  name: { fontSize: 15, fontWeight: '700', letterSpacing: -0.2 },
  meta: { fontSize: 12.5, marginTop: 2 },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  prices: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  price: { fontSize: 15.5, fontWeight: '700', fontVariant: ['tabular-nums'] },
  mrp: { fontSize: 12.5, textDecorationLine: 'line-through', fontVariant: ['tabular-nums'] },
  add: { height: 32, minWidth: 68, paddingHorizontal: 12, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  addLabel: { fontSize: 13.5, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
