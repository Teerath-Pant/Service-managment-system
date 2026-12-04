import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, Minus, Plus, ShoppingCart } from 'lucide-react-native';

import { Tap } from '@/components/ui/tap';
import { useTheme } from '@/hooks/use-theme';
import { money } from '@/utils/format';

export const BOOKING_BAR_H = 76;
const MAX_QTY = 9;

type Props = { qty: number; onQty: (qty: number) => void; total: number; added: boolean; onAdd: () => void };

/** Pinned bottom bar: quantity stepper and the add button with the running total. */
export function BookingBar({ qty, onQty, total, added, onAdd }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const label = added ? 'Added to cart' : `Add to cart · ${money(total)}`;

  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom + 10, backgroundColor: theme.bg, borderTopColor: theme.line }]}>
      <View style={[styles.stepper, { borderColor: theme.line }]}>
        <Pressable role="button" aria-label="Fewer" disabled={qty <= 1} onPress={() => onQty(qty - 1)} hitSlop={6} style={styles.step}>
          <Minus size={17} color={qty <= 1 ? theme.faint : theme.fg} strokeWidth={2.4} />
        </Pressable>
        <Animated.Text key={qty} entering={FadeInDown.duration(160)} aria-label={`Quantity ${qty}`} style={[styles.qty, { color: theme.fg }]}>
          {qty}
        </Animated.Text>
        <Pressable role="button" aria-label="More" disabled={qty >= MAX_QTY} onPress={() => onQty(qty + 1)} hitSlop={6} style={styles.step}>
          <Plus size={17} color={qty >= MAX_QTY ? theme.faint : theme.fg} strokeWidth={2.4} />
        </Pressable>
      </View>

      <Tap label={label} onPress={onAdd} to={0.97} style={styles.addSlot}>
        <View style={[styles.add, { backgroundColor: theme.primary }]}>
          <Animated.View key={added ? 'added' : 'add'} entering={FadeIn.duration(180)} style={styles.addInner}>
            {added ? <Check size={18} color={theme.onPrimary} strokeWidth={2.8} /> : <ShoppingCart size={18} color={theme.onPrimary} strokeWidth={2.2} />}
            <Text numberOfLines={1} style={[styles.addLabel, { color: theme.onPrimary }]}>
              {label}
            </Text>
          </Animated.View>
        </View>
      </Tap>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  stepper: { height: 52, borderRadius: 26, borderWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4 },
  step: { width: 40, height: 44, alignItems: 'center', justifyContent: 'center' },
  qty: { minWidth: 18, textAlign: 'center', fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] },
  addSlot: { flex: 1 },
  add: { height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  addInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  addLabel: { fontSize: 15.5, fontWeight: '700', letterSpacing: -0.2, fontVariant: ['tabular-nums'] },
});
