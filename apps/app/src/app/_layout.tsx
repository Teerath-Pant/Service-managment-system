import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useEffect } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { SplashOverlay } from '@/components/splash-overlay';
import { AppToaster } from '@/components/app-toaster';
import { useTheme } from '@/hooks/use-theme';
import { AppStoreProvider } from '@/store/app-store';
import { queryClient } from '@/lib/rpc';
import { QueryClientProvider } from '@tanstack/react-query';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const theme = useTheme();
  const base = theme.isDark ? DarkTheme : DefaultTheme;
  // Match the navigator background to ours so screen transitions don't flash another colour.
  const navTheme = { ...base, colors: { ...base.colors, background: theme.bg, card: theme.bg } };

  // The native window behind every screen defaults to white; it shows for a frame while screens slide or fade.
  // Paint it with the theme so dark mode never flashes.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(theme.bg);
  }, [theme.bg]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <AppStoreProvider>
          <ThemeProvider value={navTheme}>
            <SplashOverlay />
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.bg } }}>
              <Stack.Screen name="(tabs)" options={{ gestureEnabled: false }} />
              <Stack.Screen name="partner" options={{ gestureEnabled: false }} />
            </Stack>
            <AppToaster />
          </ThemeProvider>
        </AppStoreProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
