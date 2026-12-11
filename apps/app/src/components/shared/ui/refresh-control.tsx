import { RefreshControl, type RefreshControlProps } from 'react-native';

import { useTheme } from '@/lib/shared/use-theme';

/**
 * Pull-to-refresh spinner in the app's colours. Android's default is a white disc that disappears
 * over white cards, so it gets the solid `primary` disc with an `onPrimary` spinner.
 */
export function ThemedRefreshControl(props: RefreshControlProps) {
  const theme = useTheme();
  return <RefreshControl tintColor={theme.fg} colors={[theme.onPrimary]} progressBackgroundColor={theme.primary} {...props} />;
}
