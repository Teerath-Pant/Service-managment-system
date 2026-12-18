import { Redirect, Stack } from 'expo-router';

import { useTheme } from '@/lib/shared/use-theme';
import { useSessionUser } from '@/lib/shared/auth-client';

/** Partner area: tabs plus the screens they open. Only partner accounts get in. */
export default function PartnerLayout() {
  const theme = useTheme();
  const { role, isPending } = useSessionUser();
  if (isPending) return null;
  if (role !== 'partner') return <Redirect href="/login" />;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.bg } }}>
      <Stack.Screen name="(tabs)" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
