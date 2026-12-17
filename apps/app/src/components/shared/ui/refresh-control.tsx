import { useState } from 'react';
import { RefreshControl, type RefreshControlProps } from 'react-native';

import { useTheme } from '@/lib/shared/use-theme';

type Props = Omit<RefreshControlProps, 'refreshing' | 'onRefresh'> & { onRefresh: () => Promise<unknown> };

/**
 * Pull-to-refresh spinner in the app's colours: a white disc (the card colour, dark in dark mode) with a dark
 * spinner (light in dark mode). The disc's own shadow keeps it visible over white cards.
 * It spins only for the user's own pull, not for background refetches (after cancelling a booking,
 * marking notifications read, ...), which would otherwise pop the spinner in on their own.
 */
export function ThemedRefreshControl({ onRefresh, ...props }: Props) {
  const theme = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  return (
    <RefreshControl
      tintColor={theme.fg}
      colors={[theme.fg]}
      progressBackgroundColor={theme.surface}
      {...props}
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true);
        void onRefresh().finally(() => setRefreshing(false));
      }}
    />
  );
}
