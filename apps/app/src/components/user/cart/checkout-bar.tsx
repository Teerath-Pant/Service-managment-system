import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Lock } from 'lucide-react-native';

import { Tap } from '@/components/shared/ui/tap';
import { useTheme } from '@/lib/shared/use-theme';
import { money } from '@/lib/shared/format';

export const CHECKOUT_BAR_H = 76;

/** Pinned bottom bar: Checkout with the amount to pay. */
export function CheckoutBar({ total, onCheckout }: { total: number; onCheckout: () => void }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom + 10, backgroundColor: theme.bg, borderTopColor: theme.line }]}>
      <Tap label={`Checkout, ${money(total)}`} onPress={onCheckout} to={0.97}>
        <View style={[styles.checkout, { backgroundColor: theme.primary }]}>
          <Lock size={16} color={theme.onPrimary} strokeWidth={2.4} />
          <Text style={[styles.checkoutLabel, { color: theme.onPrimary }]}>Checkout · </Text>
          <Animated.Text key={total} entering={FadeInDown.duration(180)} style={[styles.checkoutLabel, { color: theme.onPrimary }]}>
            {money(total)}
          </Animated.Text>
        </View>
      </Tap>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth },
  checkout: { height: 52, borderRadius: 26, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  checkoutLabel: { fontSize: 15.5, fontWeight: '700', letterSpacing: -0.2, fontVariant: ['tabular-nums'] },
});
