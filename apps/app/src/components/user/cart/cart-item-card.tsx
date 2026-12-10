import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Minus, Plus, Sparkles, Trash2 } from 'lucide-react-native';

import { Cover } from '@/components/shared/ui/cover';
import { tiles } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';
import { itemLine, type CartItem } from '@/lib/shared/app-store';
import { money } from '@/lib/shared/format';

const MAX_QTY = 9;
const FALLBACK_ART = { icon: Sparkles, ...tiles.cleaning };

/** One cart line: tile, name, provider and slot, price, and a stepper that turns into a bin at 1. */
export function CartItemCard({ item, onQty }: { item: CartItem; onQty: (qty: number) => void }) {
  const theme = useTheme();
  const last = item.qty === 1;
  const DownIcon = last ? Trash2 : Minus;

  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
      <Cover art={item.art ?? FALLBACK_ART} alt={item.name} width={78} height={78} iconSize={30} style={styles.tile} />

      <View style={styles.body}>
        <Text numberOfLines={1} style={[styles.name, { color: theme.fg }]}>
          {item.name}
        </Text>
        {itemLine(item) ? (
          <Text numberOfLines={1} style={[styles.detail, { color: theme.muted }]}>
            {itemLine(item)}
          </Text>
        ) : null}

        <View style={styles.bottom}>
          <View>
            {item.qty > 1 ? <Text style={[styles.each, { color: theme.muted }]}>{money(item.price)} each</Text> : null}
            <Animated.Text key={item.qty} entering={FadeInDown.duration(160)} style={[styles.price, { color: theme.fg }]}>
              {money(item.lineTotal ?? item.price * item.qty)}
            </Animated.Text>
          </View>

          <View style={[styles.stepper, { backgroundColor: theme.field }]}>
            <Pressable
              role="button"
              aria-label={last ? `Remove ${item.name}` : `One fewer ${item.name}`}
              hitSlop={4}
              onPress={() => onQty(item.qty - 1)}
              style={({ pressed }) => [styles.step, { backgroundColor: pressed ? theme.line : 'transparent' }]}
            >
              <DownIcon size={15} color={theme.fg} strokeWidth={2.3} />
            </Pressable>
            <Animated.Text key={item.qty} entering={FadeInDown.duration(160)} style={[styles.qty, { color: theme.fg }]}>
              {item.qty}
            </Animated.Text>
            <Pressable
              role="button"
              aria-label={`One more ${item.name}`}
              aria-disabled={item.qty >= MAX_QTY}
              disabled={item.qty >= MAX_QTY}
              hitSlop={4}
              onPress={() => onQty(item.qty + 1)}
              style={({ pressed }) => [styles.step, { backgroundColor: pressed ? theme.line : 'transparent' }]}
            >
              <Plus size={15} color={item.qty >= MAX_QTY ? theme.faint : theme.fg} strokeWidth={2.3} />
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: 12, padding: 10, borderRadius: 18, borderWidth: 1 },
  tile: { borderRadius: 13 },
  body: { flex: 1, paddingTop: 2 },
  name: { fontSize: 15, fontWeight: '700', letterSpacing: -0.2 },
  detail: { fontSize: 12.5, marginTop: 2 },
  bottom: { flex: 1, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 8 },
  each: { fontSize: 11.5, fontVariant: ['tabular-nums'] },
  price: { fontSize: 16, fontWeight: '800', letterSpacing: -0.3, fontVariant: ['tabular-nums'] },
  stepper: { flexDirection: 'row', alignItems: 'center', height: 34, borderRadius: 17, paddingHorizontal: 2 },
  step: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  qty: { minWidth: 18, textAlign: 'center', fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
