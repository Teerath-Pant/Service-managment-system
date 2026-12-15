import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Tap } from '@/components/shared/ui/tap';
import { useTheme } from '@/lib/shared/use-theme';
import { money } from '@/lib/shared/format';

export const BOOKING_BAR_H = 76;

type Props = { total: number; inCart: number; onAdd: () => void; onBook: () => void };

/** Pinned bottom bar: Add to cart, and Book now (adds it, then opens the cart). */
export function BookingBar({ total, inCart, onAdd, onBook }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const addLabel = inCart ? `In cart · ${inCart}` : 'Add to cart';
  const bookLabel = `Book now · ${money(total)}`;

  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom + 10, backgroundColor: theme.bg, borderTopColor: theme.line }]}>
      <Tap label={inCart ? `Add one more, ${inCart} in cart` : 'Add to cart'} onPress={onAdd} to={0.97} style={styles.add}>
        <View style={[styles.button, { backgroundColor: theme.field }]}>
          <Text numberOfLines={1} style={[styles.label, { color: theme.fg }]}>
            {addLabel}
          </Text>
        </View>
      </Tap>
      <Tap label={bookLabel} onPress={onBook} to={0.97} style={styles.book}>
        <View style={[styles.button, { backgroundColor: theme.primary }]}>
          <Text numberOfLines={1} style={[styles.label, { color: theme.onPrimary }]}>
            {bookLabel}
          </Text>
        </View>
      </Tap>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth },
  add: { flex: 2 },
  book: { flex: 3 },
  button: { height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  label: { fontSize: 15, fontWeight: '700', letterSpacing: -0.2, fontVariant: ['tabular-nums'] },
});
