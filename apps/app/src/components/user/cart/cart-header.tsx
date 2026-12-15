import { useCallback } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Trash2 } from 'lucide-react-native';

import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { Tap } from '@/components/shared/ui/tap';
import { common } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';

/** "Your cart" on a dark bar (as on a booking), the service count under it, and a clear-cart button that asks first. */
export function CartHeader({ count, onClear }: { count: number; onClear: () => void }) {
  const theme = useTheme();

  // White status bar icons over the dark bar while the cart is on screen.
  useFocusEffect(
    useCallback(() => {
      StatusBar.setStyle('light');
      return () => StatusBar.setStyle('auto');
    }, []),
  );

  const confirmClear = () =>
    Alert.alert('Clear cart?', 'This removes every service from your cart.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: onClear },
    ]);

  return (
    <ScreenHeader
      title="Your cart"
      subtitle={count > 0 ? `${count} ${count === 1 ? 'service' : 'services'}` : undefined}
      fill={theme.live}
      right={
        count > 0 ? (
          <Tap label="Clear cart" onPress={confirmClear} to={0.88}>
            <View style={styles.bare}>
              <Trash2 size={19} color={common.white} strokeWidth={2.1} />
            </View>
          </Tap>
        ) : undefined
      }
    />
  );
}

// Same size as the back button, so the title stays centred; no circle behind the bin.
const styles = StyleSheet.create({
  bare: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
});
