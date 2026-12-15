import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Tap } from '@/components/shared/ui/tap';
import { useTheme } from '@/lib/shared/use-theme';
import { money } from '@/lib/shared/format';

export const CHECKOUT_BAR_H = 76;

/** Pinned bottom bar: a square Checkout button with the amount to pay. */
export function CheckoutBar({ total, onCheckout }: { total: number; onCheckout: () => void }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom + 10, backgroundColor: theme.bg }]}>
      <Tap label={`Checkout, ${money(total)}`} onPress={onCheckout} to={0.97}>
        <View style={[styles.checkout, { backgroundColor: theme.primary }]}>
          <Text style={[styles.label, { color: theme.onPrimary }]}>Checkout · </Text>
          <Animated.Text key={total} entering={FadeInDown.duration(180)} style={[styles.label, { color: theme.onPrimary }]}>
            {money(total)}
          </Animated.Text>
        </View>
      </Tap>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 12 },
  checkout: { height: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 16.5, fontWeight: '800', letterSpacing: 0.2, fontVariant: ['tabular-nums'] },
});
