import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import { SplashOverlay } from '@/components/shared/splash-overlay';
import { AppToaster } from '@/components/shared/app-toaster';
import { OfflineScreen } from '@/components/shared/offline-screen';
import { AddressGate } from '@/components/user/address-gate';
import { applySavedAppearance } from '@/lib/shared/appearance';
import { usePushNotifications } from '@/lib/shared/push';
import { clearExpiredSession } from '@/lib/shared/auth-client';
import { useTheme } from '@/lib/shared/use-theme';
import { AppStoreProvider } from '@/lib/shared/app-store';
import { queryClient } from '@/lib/shared/rpc';
import { QueryClientProvider } from '@tanstack/react-query';

SplashScreen.preventAutoHideAsync();
// The user's Light / Dark / System choice, before anything renders.
applySavedAppearance();

export default function RootLayout() {
  const theme = useTheme();
  usePushNotifications();
  // An expired session cookie is dead weight in the phone's store: clear it when the app opens and each time it returns.
  useEffect(() => {
    clearExpiredSession();
    const sub = AppState.addEventListener('change', (state) => state === 'active' && clearExpiredSession());
    return () => sub.remove();
  }, []);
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
      {/* Keyboard frames reach JS as it moves, so padding and bottom bars follow it in sync. The app draws edge to
          edge (headers under the status bar), so tell it the bars are translucent, or it pads them out in white. */}
      <KeyboardProvider statusBarTranslucent navigationBarTranslucent preserveEdgeToEdge>
        <QueryClientProvider client={queryClient}>
          <AppStoreProvider>
            <ThemeProvider value={navTheme}>
              {/* App-wide status bar; the splash pushes a light one on top while it shows. */}
              <StatusBar style="auto" />
              <SplashOverlay />
              <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.bg } }}>
                <Stack.Screen name="(user)/(tabs)" options={{ gestureEnabled: false }} />
                <Stack.Screen name="(auth)/getting-ready" options={{ animation: 'fade', gestureEnabled: false }} />
                {/* Fades in already green (its loader too), then folds into the page. */}
                <Stack.Screen name="(user)/booking-confirmed" options={{ animation: 'fade' }} />
              </Stack>
              <AddressGate />
              <OfflineScreen />
              <AppToaster />
            </ThemeProvider>
          </AppStoreProvider>
        </QueryClientProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
