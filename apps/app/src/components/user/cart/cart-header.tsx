import { Alert } from 'react-native';
import { Trash2 } from 'lucide-react-native';

import { useTheme } from '@/lib/shared/use-theme';

import { PageBar, PageBarButton } from './page-bar';

/** "Your cart" with the service count, and a clear-cart button that asks first. */
export function CartHeader({ count, onClear }: { count: number; onClear: () => void }) {
  const theme = useTheme();

  const confirmClear = () =>
    Alert.alert('Clear cart?', 'This removes every service from your cart.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: onClear },
    ]);

  return (
    <PageBar
      title="Your cart"
      note={count > 0 ? `${count} ${count === 1 ? 'service' : 'services'}` : undefined}
      right={
        count > 0 ? (
          <PageBarButton label="Clear cart" onPress={confirmClear}>
            <Trash2 size={17} color={theme.fg} strokeWidth={2.1} />
          </PageBarButton>
        ) : undefined
      }
    />
  );
}
