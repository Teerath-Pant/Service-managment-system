import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardStickyView } from 'react-native-keyboard-controller';
import { ChevronRight, MapPin } from 'lucide-react-native';

import { Tap } from '@/components/shared/ui/tap';
import { common } from '@/constants/colors';
import type { Address } from '@/data/addresses';
import { useTheme } from '@/lib/shared/use-theme';
import { money } from '@/lib/shared/format';

/** Height of the bar above the safe area, for the list's bottom padding. */
export const CHECKOUT_BAR_H = 140;

type Props = {
  /** The amount to pay, on the left of the button; left out on the cart, where the next step is the time, not paying. */
  total?: number;
  address: Address | null;
  onAddress: () => void;
  /** What the button does, e.g. "Checkout" or "Place booking"; also says what is missing ("Pick a time"). */
  action: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
};

/**
 * Pinned bottom bar of the cart and checkout, Blinkit-style: where the service happens (with Change), then a wide
 * green button with the action, and the total on its left when there is one.
 */
export function CheckoutBar({ total, address, onAddress, action, onPress, disabled, loading }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    // Pinned with position absolute, so the screen's keyboard padding doesn't lift it: it rides the keyboard itself,
    // frame by frame, like the login button.
    <KeyboardStickyView style={[styles.bar, { paddingBottom: insets.bottom + 10, backgroundColor: theme.surface, shadowColor: theme.fg }]}>
      <Tap label={address ? `Service at ${address.label}. Change address` : 'Add an address'} onPress={onAddress} to={0.98}>
        <View style={styles.where}>
          <MapPin size={22} color={theme.brand} strokeWidth={2.2} />
          <View style={styles.flex}>
            <Text numberOfLines={1} style={[styles.whereTitle, { color: theme.fg }]}>
              {address ? (
                <>
                  Service at <Text style={styles.bold}>{address.label}</Text>
                </>
              ) : (
                'Where should we come?'
              )}
            </Text>
            <Text numberOfLines={1} style={[styles.whereNote, address?.unserved ? { color: theme.danger, fontWeight: '700' } : { color: theme.muted }]}>
              {!address ? 'Add your address to continue' : address.unserved ? "We don't serve this pincode yet" : address.street}
            </Text>
          </View>
          <Text style={[styles.change, { color: theme.good }]}>{address ? 'Change' : 'Add'}</Text>
        </View>
      </Tap>

      <Tap label={total === undefined ? action : `${action}, total ${money(total)}`} onPress={onPress} disabled={disabled || loading} to={0.98}>
        <View style={[styles.button, total === undefined && styles.centred, { backgroundColor: theme.good, opacity: disabled ? 0.45 : 1 }]}>
          {total === undefined ? null : (
            <View>
              <Animated.Text key={total} entering={FadeInDown.duration(180)} style={styles.total}>
                {money(total)}
              </Animated.Text>
              <Text style={styles.totalLabel}>TOTAL</Text>
            </View>
          )}
          {loading ? (
            <ActivityIndicator color={common.white} />
          ) : (
            <Animated.View key={action} entering={FadeInDown.duration(180)} style={styles.go}>
              <Text style={[styles.goLabel, total === undefined && styles.goSmall]}>{action}</Text>
              <ChevronRight size={20} color={common.white} strokeWidth={2.8} />
            </Animated.View>
          )}
        </View>
      </Tap>
    </KeyboardStickyView>
  );
}

const styles = StyleSheet.create({
  // Soft shadow above the bar instead of a border.
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 12,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -3 },
    elevation: 12,
  },
  where: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
  whereTitle: { fontSize: 14, fontWeight: '600' },
  bold: { fontWeight: '800' },
  whereNote: { fontSize: 12, marginTop: 1 },
  change: { fontSize: 14, fontWeight: '800' },
  button: { height: 58, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  centred: { justifyContent: 'center' },
  total: { color: common.white, fontSize: 17, fontWeight: '800', fontVariant: ['tabular-nums'] },
  totalLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 10.5, fontWeight: '700', letterSpacing: 0.8 },
  go: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  goLabel: { color: common.white, fontSize: 17, fontWeight: '800' },
  // The cart's label stands alone in the button, so it can be quieter.
  goSmall: { fontSize: 15, fontWeight: '700' },
});
