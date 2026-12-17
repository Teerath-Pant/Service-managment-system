import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Minus, Plus, Sparkles, X } from 'lucide-react-native';

import { Cover } from '@/components/shared/ui/cover';
import { common, tiles } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';
import { itemLine, type CartItem } from '@/lib/shared/app-store';
import { money } from '@/lib/shared/format';

const MAX_QTY = 9;
const FALLBACK_ART = { icon: Sparkles, ...tiles.cleaning };

type Props = { item: CartItem; onQty: (qty: number) => void; onRemoveAddon?: (addonId: string) => void };

/**
 * One cart line, Blinkit-style, inside the white "Your services" block: photo, name, add-ons (tap to remove),
 * and on the right a filled green stepper over the price (struck-out price when there is a discount).
 */
export function CartItemCard({ item, onQty, onRemoveAddon }: Props) {
  const theme = useTheme();
  const total = item.lineTotal ?? item.price * item.qty;
  const before = item.mrp ? total + (item.mrp - item.price) * item.qty : undefined;
  const last = item.qty === 1;

  return (
    <View style={styles.row}>
      <Cover art={item.art ?? FALLBACK_ART} alt={item.name} width={68} height={68} iconSize={28} style={styles.photo} />

      <View style={styles.body}>
        <Text numberOfLines={2} style={[styles.name, { color: theme.fg }]}>
          {item.name}
        </Text>
        {item.qty > 1 ? <Text style={[styles.each, { color: theme.muted }]}>{money(item.price)} each</Text> : null}
        {onRemoveAddon && item.addons?.length ? (
          <View style={styles.chips}>
            {item.addons.map((a) => (
              <Pressable
                key={a.id}
                role="button"
                aria-label={`Remove ${a.name}`}
                hitSlop={4}
                onPress={() => onRemoveAddon(a.id)}
                style={({ pressed }) => [styles.chip, { backgroundColor: theme.field, opacity: pressed ? 0.55 : 1 }]}
              >
                <Text numberOfLines={1} style={[styles.chipText, { color: theme.fg }]}>
                  + {a.name}
                </Text>
                <X size={12} color={theme.muted} strokeWidth={2.6} />
              </Pressable>
            ))}
          </View>
        ) : itemLine(item) ? (
          <Text numberOfLines={1} style={[styles.each, { color: theme.muted }]}>
            {itemLine(item)}
          </Text>
        ) : null}
      </View>

      <View style={styles.side}>
        <View style={[styles.stepper, { backgroundColor: theme.good }]}>
          <Pressable
            role="button"
            aria-label={last ? `Remove ${item.name}` : `One fewer ${item.name}`}
            hitSlop={4}
            onPress={() => onQty(item.qty - 1)}
            style={({ pressed }) => [styles.step, { opacity: pressed ? 0.6 : 1 }]}
          >
            <Minus size={15} color={common.white} strokeWidth={3} />
          </Pressable>
          <Animated.Text key={item.qty} entering={FadeInDown.duration(160)} style={styles.qty}>
            {item.qty}
          </Animated.Text>
          <Pressable
            role="button"
            aria-label={`One more ${item.name}`}
            aria-disabled={item.qty >= MAX_QTY}
            disabled={item.qty >= MAX_QTY}
            hitSlop={4}
            onPress={() => onQty(item.qty + 1)}
            style={({ pressed }) => [styles.step, { opacity: item.qty >= MAX_QTY ? 0.4 : pressed ? 0.6 : 1 }]}
          >
            <Plus size={15} color={common.white} strokeWidth={3} />
          </Pressable>
        </View>
        <View style={styles.prices}>
          {before ? <Text style={[styles.mrp, { color: theme.muted }]}>{money(before)}</Text> : null}
          <Animated.Text key={total} entering={FadeInDown.duration(160)} style={[styles.price, { color: theme.fg }]}>
            {money(total)}
          </Animated.Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
  photo: { borderRadius: 14 },
  body: { flex: 1, paddingTop: 2 },
  name: { fontSize: 14.5, fontWeight: '700', letterSpacing: -0.2, lineHeight: 19 },
  each: { fontSize: 12.5, marginTop: 3 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, maxWidth: '100%', paddingLeft: 9, paddingRight: 7, height: 24, borderRadius: 8 },
  chipText: { flexShrink: 1, fontSize: 12, fontWeight: '600' },
  side: { alignItems: 'flex-end', gap: 8 },
  // Filled green stepper with white marks, square-ish corners.
  stepper: { flexDirection: 'row', alignItems: 'center', height: 34, borderRadius: 9, paddingHorizontal: 2 },
  step: { width: 30, height: 34, alignItems: 'center', justifyContent: 'center' },
  qty: { minWidth: 16, textAlign: 'center', color: common.white, fontSize: 14.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
  prices: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  mrp: { fontSize: 12.5, textDecorationLine: 'line-through', fontVariant: ['tabular-nums'] },
  price: { fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
