import { useState } from 'react';
import { RefreshControl, type RefreshControlProps } from 'react-native';

import { useTheme } from '@/lib/shared/use-theme';

type Props = Omit<RefreshControlProps, 'refreshing' | 'onRefresh'> & { onRefresh: () => Promise<unknown> };

/**
 * Pull-to-refresh spinner in the app's colours. Android's default is a white disc that disappears
 * over white cards, so it gets the solid `primary` disc with an `onPrimary` spinner.
 * It spins only for the user's own pull, not for background refetches (after cancelling a booking,
 * marking notifications read, ...), which would otherwise pop the spinner in on their own.
 */
export function ThemedRefreshControl({ onRefresh, ...props }: Props) {
  const theme = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  return (
    <RefreshControl
      tintColor={theme.fg}
      colors={[theme.onPrimary]}
      progressBackgroundColor={theme.primary}
      {...props}
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true);
        void onRefresh().finally(() => setRefreshing(false));
      }}
    />
  );
}
