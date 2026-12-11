import { Alert, StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Trash2 } from 'lucide-react-native';

import { HeaderButton, ScreenHeader } from '@/components/shared/ui/screen-header';
import { useTheme } from '@/lib/shared/use-theme';

/** "Cart" with the item count, and a clear-cart button that asks first. */
export function CartHeader({ count, onClear }: { count: number; onClear: () => void }) {
  const theme = useTheme();

  const confirmClear = () =>
    Alert.alert('Clear cart?', 'This removes every service from your cart.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: onClear },
    ]);

  return (
    <ScreenHeader
      title="Cart"
      badge={
        count > 0 ? (
          <Animated.View entering={FadeIn.duration(160)} style={[styles.count, { backgroundColor: theme.field }]}>
            <Animated.Text key={count} entering={FadeInDown.duration(160)} style={[styles.countText, { color: theme.muted }]}>
              {count}
            </Animated.Text>
          </Animated.View>
        ) : null
      }
      right={
        count > 0 ? (
          <HeaderButton label="Clear cart" onPress={confirmClear}>
            <Trash2 size={17} color={theme.fg} strokeWidth={2.1} />
          </HeaderButton>
        ) : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  count: { minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  countText: { fontSize: 11.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
